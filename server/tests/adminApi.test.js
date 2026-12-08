import assert from "node:assert/strict";
import { after, test } from "node:test";

process.env.AUTH_SECRET = "admin-api-test-secret-with-at-least-thirty-two-characters";

const [
  { default: express },
  { default: adminRouter },
  { default: Post },
  { default: User },
  { default: cloudinary },
  tokens,
] = await Promise.all([
  import("express"),
  import("../routes/Admin.js"),
  import("../models/Posts.js"),
  import("../models/User.js"),
  import("../config/cloudinary.js"),
  import("../utils/tokens.js"),
]);

const adminId = "507f1f77bcf86cd799439011";
const editorId = "507f1f77bcf86cd799439012";
const postId = "507f1f77bcf86cd799439013";
const app = express();
app.use(express.json());
app.use("/api/admin", adminRouter);
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({ message: error.message });
});

const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const address = server.address();
const apiUrl = `http://127.0.0.1:${address.port}/api/admin`;

const createHeaders = (id, role) => ({
  Authorization: `Bearer ${tokens.createToken({
    id,
    email: `${role}@example.test`,
    name: `Test ${role}`,
    role,
  })}`,
});
const adminHeaders = createHeaders(adminId, "admin");
const editorHeaders = createHeaders(editorId, "user");

let accountBlocked = false;
let lastUserQuery;
let lastPostQuery;
let lastBlockUpdate;
let deletedCloudinaryId;
let deletedPostId;

const originals = {
  userFindById: User.findById,
  userFind: User.find,
  userFindOneAndUpdate: User.findOneAndUpdate,
  postFind: Post.find,
  postFindById: Post.findById,
  postDeleteOne: Post.deleteOne,
  cloudinaryDestroy: cloudinary.uploader.destroy,
};

User.findById = (id) => ({
  select: async () => ({
    _id: id,
    role: id === adminId ? "admin" : "user",
    isBlocked: id === editorId && accountBlocked,
  }),
});
User.find = (query) => ({
  select: (projection) => ({
    sort: async () => {
      lastUserQuery = { query, projection };
      return [{ _id: editorId, name: "Test Editor", email: "editor@example.test" }];
    },
  }),
});
User.findOneAndUpdate = async (query, update, options) => {
  lastBlockUpdate = { query, update, options };
  return {
    _id: editorId,
    name: "Test Editor",
    email: "editor@example.test",
    ...update.$set,
  };
};
Post.find = (query) => ({
  sort: async () => {
    lastPostQuery = query;
    return [];
  },
});
Post.findById = async (id) => ({
  _id: id,
  id,
  photoPublicId: "visioncraft/test-image",
});
Post.deleteOne = async (query) => {
  deletedPostId = query._id;
  return { deletedCount: 1 };
};
cloudinary.uploader.destroy = async (publicId) => {
  deletedCloudinaryId = publicId;
  return { result: "ok" };
};

after(async () => {
  User.findById = originals.userFindById;
  User.find = originals.userFind;
  User.findOneAndUpdate = originals.userFindOneAndUpdate;
  Post.find = originals.postFind;
  Post.findById = originals.postFindById;
  Post.deleteOne = originals.postDeleteOne;
  cloudinary.uploader.destroy = originals.cloudinaryDestroy;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("Admin can list registered Editors and change only Editor block status", async () => {
  const listResponse = await fetch(`${apiUrl}/users`, { headers: adminHeaders });
  assert.equal(listResponse.status, 200);
  assert.deepEqual(lastUserQuery, {
    query: { role: "user" },
    projection: "name email isBlocked createdAt",
  });

  const blockResponse = await fetch(`${apiUrl}/users/${editorId}/block`, {
    method: "PATCH",
    headers: { ...adminHeaders, "Content-Type": "application/json" },
    body: JSON.stringify({ blocked: true }),
  });
  assert.equal(blockResponse.status, 200);
  assert.deepEqual(lastBlockUpdate, {
    query: { _id: editorId, role: "user" },
    update: { $set: { isBlocked: true } },
    options: {
      new: true,
      runValidators: true,
      projection: "name email isBlocked createdAt",
    },
  });
  assert.equal((await blockResponse.json()).data.isBlocked, true);
});

test("blocked Editors lose authenticated access immediately", async () => {
  accountBlocked = true;
  const blockedResponse = await fetch(`${apiUrl}/users`, {
    headers: editorHeaders,
  });
  assert.equal(blockedResponse.status, 403);
  assert.equal((await blockedResponse.json()).message, "This account has been blocked");
  accountBlocked = false;
});

test("Admin can filter all content and delete its database and Cloudinary records", async () => {
  const draftsResponse = await fetch(`${apiUrl}/posts?status=drafts`, {
    headers: adminHeaders,
  });
  assert.equal(draftsResponse.status, 200);
  assert.deepEqual(lastPostQuery, { isPublished: false });

  const deleteResponse = await fetch(`${apiUrl}/posts/${postId}`, {
    method: "DELETE",
    headers: adminHeaders,
  });
  assert.equal(deleteResponse.status, 200);
  assert.deepEqual(await deleteResponse.json(), {
    success: true,
    data: { id: postId },
  });
  assert.equal(deletedCloudinaryId, "visioncraft/test-image");
  assert.equal(deletedPostId, postId);
});

test("Editor cannot access Admin-only endpoints", async () => {
  const response = await fetch(`${apiUrl}/users`, { headers: editorHeaders });
  assert.equal(response.status, 403);
  assert.equal((await response.json()).message, "Administrator access is required");
});
