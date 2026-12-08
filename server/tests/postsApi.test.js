import assert from "node:assert/strict";
import { after, test } from "node:test";

process.env.AUTH_SECRET = "posts-api-test-secret-with-at-least-thirty-two-characters";

const [
  { default: express },
  { default: postsRouter },
  { default: Post },
  { default: User },
  tokens,
] =
  await Promise.all([
    import("express"),
    import("../routes/Posts.js"),
    import("../models/Posts.js"),
    import("../models/User.js"),
    import("../utils/tokens.js"),
  ]);

const ownerId = "507f1f77bcf86cd799439011";
const postId = "507f1f77bcf86cd799439012";
const app = express();
app.use(express.json());
app.use("/api/post", postsRouter);
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({ message: error.message });
});

const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const address = server.address();
const apiUrl = `http://127.0.0.1:${address.port}/api/post`;
const token = tokens.createToken({
  id: ownerId,
  email: "editor@example.test",
  name: "Test Editor",
  role: "user",
});
const headers = { Authorization: `Bearer ${token}` };

let lastFindQuery;
let lastFindOneQuery;
let lastUpdate;
const originalFind = Post.find;
const originalFindOne = Post.findOne;
const originalFindOneAndUpdate = Post.findOneAndUpdate;
const originalUserFindById = User.findById;

User.findById = (id) => ({
  select: async () => ({ _id: id, role: "user", isBlocked: false }),
});
Post.find = (query) => ({
  sort: async () => {
    lastFindQuery = query;
    return [];
  },
});
Post.findOne = async (query) => {
  lastFindOneQuery = query;
  return query._id === postId
    ? {
        _id: postId,
        name: "Test Editor",
        prompt: "A colorful landscape",
        photo: "https://images.example.test/landscape.jpg",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      }
    : null;
};
Post.findOneAndUpdate = async (query, update, options) => {
  lastUpdate = { query, update, options };
  return { _id: postId, ownerId, ...update.$set };
};

after(async () => {
  Post.find = originalFind;
  Post.findOne = originalFindOne;
  Post.findOneAndUpdate = originalFindOneAndUpdate;
  User.findById = originalUserFindById;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("public share links return only published image details", async () => {
  const response = await fetch(`${apiUrl}/${postId}`);

  assert.equal(response.status, 200);
  assert.deepEqual(lastFindOneQuery, {
    _id: postId,
    $or: [{ isPublished: true }, { isPublished: { $exists: false } }],
  });
  assert.deepEqual((await response.json()).data, {
    _id: postId,
    name: "Test Editor",
    prompt: "A colorful landscape",
    photo: "https://images.example.test/landscape.jpg",
    createdAt: "2026-01-01T00:00:00.000Z",
  });

  const missingResponse = await fetch(`${apiUrl}/507f1f77bcf86cd799439013`);
  assert.equal(missingResponse.status, 404);

  const invalidResponse = await fetch(`${apiUrl}/not-an-image-id`);
  assert.equal(invalidResponse.status, 400);
});

test("private content filtering scopes each status to the signed-in Editor", async () => {
  const draftsResponse = await fetch(`${apiUrl}/mine?status=drafts`, {
    headers,
  });
  assert.equal(draftsResponse.status, 200);
  assert.deepEqual(lastFindQuery, { ownerId, isPublished: false });

  const publishedResponse = await fetch(`${apiUrl}/mine?status=published`, {
    headers,
  });
  assert.equal(publishedResponse.status, 200);
  assert.deepEqual(lastFindQuery, {
    ownerId,
    $or: [{ isPublished: true }, { isPublished: { $exists: false } }],
  });

  const allResponse = await fetch(`${apiUrl}/mine?status=all`, { headers });
  assert.equal(allResponse.status, 200);
  assert.deepEqual(lastFindQuery, { ownerId });

  const invalidResponse = await fetch(`${apiUrl}/mine?status=unknown`, {
    headers,
  });
  assert.equal(invalidResponse.status, 400);
});

test("draft and publish endpoints update only the requested status for the owner", async () => {
  const draftResponse = await fetch(`${apiUrl}/${postId}/draft`, {
    method: "PATCH",
    headers,
  });
  assert.equal(draftResponse.status, 200);
  assert.deepEqual(lastUpdate, {
    query: { _id: postId, ownerId },
    update: { $set: { isPublished: false } },
    options: { new: true, runValidators: true },
  });
  assert.equal((await draftResponse.json()).data.isPublished, false);

  const publishResponse = await fetch(`${apiUrl}/${postId}/publish`, {
    method: "PATCH",
    headers,
  });
  assert.equal(publishResponse.status, 200);
  assert.deepEqual(lastUpdate, {
    query: { _id: postId, ownerId },
    update: { $set: { isPublished: true } },
    options: { new: true, runValidators: true },
  });
  assert.equal((await publishResponse.json()).data.isPublished, true);

  const invalidIdResponse = await fetch(`${apiUrl}/invalid-id/draft`, {
    method: "PATCH",
    headers,
  });
  assert.equal(invalidIdResponse.status, 400);
});
