import React, { useEffect, useState } from "react";
import styled from "styled-components";
import {
  AutoAwesome,
  BookmarkBorderRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditRounded,
  OpenInNewRounded,
  SaveRounded,
} from "@mui/icons-material";
import {
  GenerateImageFromPrompt,
  DeleteAdminPost,
  GetAdminPosts,
  GetMyPosts,
  PublishPost,
  SavePostAsDraft,
} from "../api";
import { useNavigate } from "react-router-dom";
import { normalizeImageSource } from "../utils/imageSource";
import ConfirmationDialog from "../components/ConfirmationDialog";
import FeedbackToast from "../components/FeedbackToast";
import { useAuth } from "../utils/AuthContext";

const Page = styled.main`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 38px 30px 60px;
  background:
    radial-gradient(ellipse at 50% 0, #6e48bd18, transparent 48%),
    ${({ theme }) => theme.bg};

  @media (max-width: 600px) {
    padding: 27px 16px 40px;
  }
`;

const Content = styled.div`
  width: min(1120px, 100%);
  margin: 0 auto;
`;

const Header = styled.header`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 27px;

  h1 {
    margin: 7px 0 8px;
    color: ${({ theme }) => theme.text_primary};
    font-size: clamp(29px, 4vw, 40px);
    letter-spacing: -1.6px;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.text_secondary};
    font-size: 13px;
    line-height: 1.6;
  }

  @media (max-width: 600px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const Eyebrow = styled.div`
  color: #bca2ff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
`;

const FilterBar = styled.div`
  display: flex;
  gap: 7px;
  margin: 0 0 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ffffff12;
`;

const FilterButton = styled.button`
  padding: 8px 13px;
  border: 1px solid ${({ $active }) => ($active ? "#a88bf13d" : "transparent")};
  border-radius: 9px;
  color: ${({ $active }) => ($active ? "#e5d7ff" : "#aaa8b7")};
  background: ${({ $active }) => ($active ? "#8f6dd52b" : "transparent")};
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: #f0e9ff;
    background: #ffffff0f;
  }
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 39px;
  padding: 0 13px;
  border: 0;
  border-radius: 9px;
  color: white;
  background: linear-gradient(110deg, #7350df, #a16ae9);
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    cursor: wait;
    opacity: 0.65;
  }
`;

const Status = styled.div`
  margin: 24px 0;
  padding: 14px 16px;
  border: 1px solid ${({ $error }) => ($error ? "#b35b6850" : "#7f69b744")};
  border-radius: 12px;
  color: ${({ $error }) => ($error ? "#ffb5bd" : "#d4c6ff")};
  background: ${({ $error }) => ($error ? "#9e334414" : "#7958d312")};
  font-size: 12px;

  button {
    margin-left: 8px;
    padding: 0;
    border: 0;
    color: inherit;
    background: none;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.article`
  overflow: hidden;
  border: 1px solid #ffffff16;
  border-radius: 16px;
  background: #1c1e27;
  box-shadow: 0 12px 30px #00000020;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 18px 38px #00000038;
  }
`;

const Preview = styled.img`
  width: 100%;
  aspect-ratio: 1.12;
  display: block;
  object-fit: cover;
  background: #292a38;
`;

const CardBody = styled.div`
  padding: 14px;
`;

const CardTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
`;

const Badge = styled.span`
  padding: 5px 8px;
  border: 1px solid ${({ $published }) => ($published ? "#53c99b40" : "#af8aff40")};
  border-radius: 20px;
  color: ${({ $published }) => ($published ? "#8de1c1" : "#cbb7ff")};
  background: ${({ $published }) => ($published ? "#53c99b12" : "#af8aff12")};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const CardDate = styled.span`
  color: #888a98;
  font-size: 9px;
`;

const Prompt = styled.p`
  display: -webkit-box;
  min-height: 40px;
  overflow: hidden;
  margin: 0 0 14px;
  color: #eeedf4;
  font-size: 11px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const CardActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid #ffffff21;
  border-radius: 8px;
  color: #e4e0ef;
  background: #ffffff08;
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    border-color: #ab8bea;
    background: #885ed91a;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.55;
  }
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  overflow-y: auto;
  padding: 22px;
  background: #080811c9;
  backdrop-filter: blur(7px);
`;

const Dialog = styled.section`
  position: relative;
  width: min(520px, 100%);
  padding: 22px;
  border: 1px solid #ffffff20;
  border-radius: 18px;
  color: #f5f2ff;
  background: #1c1b29;
  box-shadow: 0 30px 90px #00000070;

  h2 {
    margin: 0 40px 7px 0;
    font-size: 21px;
    letter-spacing: -0.5px;
  }

  p {
    margin: 0 0 15px;
    color: #a7a3b8;
    font-size: 11px;
    line-height: 1.6;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 14px;
  right: 14px;
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 1px solid #ffffff20;
  border-radius: 50%;
  color: #e6e1f4;
  background: #ffffff09;
  cursor: pointer;
`;

const EditPreview = styled.img`
  width: 100%;
  max-height: 245px;
  margin-bottom: 14px;
  border-radius: 11px;
  object-fit: cover;
`;

const PromptLabel = styled.label`
  display: grid;
  gap: 7px;
  color: #d7d2e6;
  font-size: 11px;
  font-weight: 600;

  textarea {
    width: 100%;
    min-height: 105px;
    resize: vertical;
    padding: 11px;
    border: 1px solid #ffffff24;
    border-radius: 9px;
    outline: none;
    color: #f5f2ff;
    background: #10101a;
    font: inherit;
    font-size: 11px;
    line-height: 1.6;
  }

  textarea:focus {
    border-color: #a184e8;
    box-shadow: 0 0 0 3px #8d6ce31c;
  }
`;

const DialogFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 15px;
`;

const ContentManagement = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user.role === "admin";
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [filter, setFilter] = useState("all");
  const [editingPost, setEditingPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [updatingPostId, setUpdatingPostId] = useState("");
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    (isAdmin ? GetAdminPosts(filter) : GetMyPosts(filter))
      .then(({ data }) => {
        if (!active) return;
        if (!Array.isArray(data?.data)) {
          setPosts([]);
          setError("Your content library returned an unexpected response.");
          return;
        }
        setPosts(data.data);
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError.response?.data?.message ||
            "Your content library couldn't load. Please try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, isAdmin, loadAttempt]);

  const saveEdit = async () => {
    if (!editingPost?.prompt.trim()) {
      setRequestError("Add a prompt before regenerating this image.");
      return;
    }

    setSaving(true);
    setRequestError("");
    try {
      const { data } = await GenerateImageFromPrompt({
        prompt: editingPost.prompt,
        postId: editingPost._id,
      });
      if (!data?.photo || data.postId !== editingPost._id) {
        throw new Error("The regenerated image wasn't confirmed by the server.");
      }

      setPosts((currentPosts) =>
        currentPosts.map((post) =>
          post._id === editingPost._id
            ? { ...post, prompt: editingPost.prompt, photo: data.photo }
            : post
        )
      );
      setEditingPost(null);
      setToast({
        open: true,
        severity: "success",
        message: "Image regenerated and saved.",
      });
    } catch (error) {
      setRequestError(
        error.response?.data?.message ||
          "The image couldn't be regenerated. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const changePostStatus = async () => {
    if (!pendingStatusChange) return;

    const { post, status } = pendingStatusChange;
    setUpdatingPostId(post._id);
    try {
      const { data } =
        status === "published"
          ? await PublishPost(post._id)
          : await SavePostAsDraft(post._id);
      const expectedPublished = status === "published";
      if (
        !data?.data?._id ||
        data.data.isPublished !== expectedPublished
      ) {
        throw new Error("The image status could not be confirmed by the server.");
      }

      const updatedPost = data.data;
      const remainsInFilter =
        filter === "all" ||
        (filter === "drafts" && !updatedPost.isPublished) ||
        (filter === "published" && updatedPost.isPublished);
      setPosts((currentPosts) =>
        remainsInFilter
          ? currentPosts.map((currentPost) =>
              currentPost._id === post._id ? updatedPost : currentPost
            )
          : currentPosts.filter((currentPost) => currentPost._id !== post._id)
      );
      setPendingStatusChange(null);
      setToast({
        open: true,
        severity: "success",
        message:
          status === "published"
            ? "Image shared to Explore."
            : "Image saved to your drafts.",
      });
    } catch (requestError) {
      setToast({
        open: true,
        severity: "error",
        message:
          requestError.response?.data?.message ||
          requestError.message ||
          "The image status could not be updated. Please try again.",
      });
    } finally {
      setUpdatingPostId("");
    }
  };

  const deletePost = async () => {
    if (!pendingDelete) return;

    setUpdatingPostId(pendingDelete._id);
    try {
      const { data } = await DeleteAdminPost(pendingDelete._id);
      if (data?.data?.id !== pendingDelete._id) {
        throw new Error("The deleted image wasn't confirmed by the server.");
      }

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post._id !== pendingDelete._id)
      );
      setToast({
        open: true,
        severity: "success",
        message: "Image deleted from the content library.",
      });
      setPendingDelete(null);
    } catch (requestError) {
      setToast({
        open: true,
        severity: "error",
        message:
          requestError.response?.data?.message ||
          requestError.message ||
          "The image couldn't be deleted. Please try again.",
      });
    } finally {
      setUpdatingPostId("");
    }
  };

  const emptyMessage =
    filter === "drafts"
      ? "No drafts yet. Generated images you keep private will appear here."
      : filter === "published"
        ? "No published images yet. Share a draft to add it to Explore."
        : "No images yet. Generate an image and it will be saved here automatically.";
  const isPublishing = pendingStatusChange?.status === "published";

  return (
    <Page>
      <Content>
        <Header>
          <div>
            <Eyebrow>{isAdmin ? "Administrator workspace" : "Editor workspace"}</Eyebrow>
            <h1>Content Management</h1>
            <p>
              {isAdmin
                ? "Review and manage generated images across all Editor accounts."
                : "Your generated images, drafts, and community posts — all in one place."}
            </p>
          </div>
          <PrimaryButton type="button" onClick={() => navigate("/post")}>
            <AutoAwesome style={{ fontSize: 16 }} />
            Generate an image
          </PrimaryButton>
        </Header>

        <FilterBar aria-label="Filter content">
          {[
            { value: "all", label: "All" },
            { value: "drafts", label: "Drafts" },
            { value: "published", label: "Published" },
          ].map((option) => (
            <FilterButton
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              $active={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </FilterButton>
          ))}
        </FilterBar>

        {requestError && <Status $error role="alert">{requestError}</Status>}
        {loading ? (
          <Status role="status">Loading your content…</Status>
        ) : error ? (
          <Status $error role="alert">
            {error}
            <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
              Try again
            </button>
          </Status>
        ) : posts.length === 0 ? (
          <Status>
            {emptyMessage}
            <button type="button" onClick={() => navigate("/post")}>
              Generate an image
            </button>
          </Status>
        ) : (
          <Grid>
            {posts.map((post) => (
              <Card key={post._id}>
                <Preview
                  src={normalizeImageSource(post.photo)}
                  alt={post.prompt}
                  loading="lazy"
                />
                <CardBody>
                  <CardTop>
                    <Badge $published={post.isPublished}>
                      {post.isPublished ? "In Explore" : "Private draft"}
                    </Badge>
                    {post.createdAt && (
                      <CardDate>
                        {new Date(post.createdAt).toLocaleDateString()}
                      </CardDate>
                    )}
                  </CardTop>
                  {isAdmin && (
                    <CardDate>Created by {post.name || "Unknown Editor"}</CardDate>
                  )}
                  <Prompt>{post.prompt}</Prompt>
                  <CardActions>
                    <SecondaryButton
                      type="button"
                      onClick={() => {
                        setRequestError("");
                        setEditingPost({ ...post });
                      }}
                    >
                      <EditRounded style={{ fontSize: 14 }} />
                      Edit & regenerate
                    </SecondaryButton>
                    {isAdmin ? (
                      <SecondaryButton
                        type="button"
                        disabled={updatingPostId === post._id}
                        onClick={() => setPendingDelete(post)}
                      >
                        <DeleteOutlineRounded style={{ fontSize: 14 }} />
                        Delete
                      </SecondaryButton>
                    ) : (
                      <SecondaryButton
                        type="button"
                        disabled={updatingPostId === post._id}
                        onClick={() =>
                          setPendingStatusChange({
                            post,
                            status: post.isPublished ? "draft" : "published",
                          })
                        }
                      >
                        {post.isPublished ? (
                          <BookmarkBorderRounded style={{ fontSize: 14 }} />
                        ) : (
                          <OpenInNewRounded style={{ fontSize: 14 }} />
                        )}
                        {updatingPostId === post._id
                          ? "Updating…"
                          : post.isPublished
                            ? "Save as draft"
                            : "Share to Explore"}
                      </SecondaryButton>
                    )}
                  </CardActions>
                </CardBody>
              </Card>
            ))}
          </Grid>
        )}
      </Content>

      {editingPost && (
        <Overlay
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingPost(null);
            }
          }}
        >
          <Dialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-image-title"
          >
            <CloseButton
              type="button"
              aria-label="Close image editor"
              disabled={saving}
              onClick={() => setEditingPost(null)}
            >
              <CloseRounded fontSize="small" />
            </CloseButton>
            <h2 id="edit-image-title">Edit your image</h2>
            <p>Update the prompt and regenerate. This replaces the image in your library.</p>
            <EditPreview
              src={normalizeImageSource(editingPost.photo)}
              alt={editingPost.prompt}
            />
            <PromptLabel>
              Image prompt
              <textarea
                value={editingPost.prompt}
                maxLength={2000}
                onChange={(event) =>
                  setEditingPost({ ...editingPost, prompt: event.target.value })
                }
              />
            </PromptLabel>
            {requestError && <Status $error role="alert">{requestError}</Status>}
            <DialogFooter>
              <SecondaryButton
                type="button"
                disabled={saving}
                onClick={() => setEditingPost(null)}
              >
                Cancel
              </SecondaryButton>
              <PrimaryButton
                type="button"
                disabled={saving || !editingPost.prompt.trim()}
                onClick={saveEdit}
              >
                <SaveRounded style={{ fontSize: 15 }} />
                {saving ? "Regenerating…" : "Regenerate & save"}
              </PrimaryButton>
            </DialogFooter>
          </Dialog>
        </Overlay>
      )}

      <ConfirmationDialog
        open={Boolean(pendingStatusChange)}
        title={
          isPublishing
            ? "Share this image?"
            : "Save this image as a draft?"
        }
        message={
          isPublishing
            ? "This image will be visible to everyone in Explore. You can move it back to drafts later."
            : "This image will be removed from Explore but remain in your Content Management."
        }
        confirmLabel={isPublishing ? "Share to Explore" : "Save as draft"}
        busyLabel={isPublishing ? "Sharing…" : "Saving…"}
        busy={Boolean(updatingPostId)}
        onCancel={() => setPendingStatusChange(null)}
        onConfirm={changePostStatus}
      />
      <ConfirmationDialog
        open={Boolean(pendingDelete)}
        title="Delete this image?"
        message={`This permanently removes the image${pendingDelete?.name ? ` created by ${pendingDelete.name}` : ""} from the content library and Explore. This action cannot be undone.`}
        confirmLabel="Delete image"
        busyLabel="Deleting…"
        busy={Boolean(updatingPostId)}
        onCancel={() => setPendingDelete(null)}
        onConfirm={deletePost}
      />
      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast((currentToast) => ({ ...currentToast, open: false }))}
      />
    </Page>
  );
};

export default ContentManagement;
