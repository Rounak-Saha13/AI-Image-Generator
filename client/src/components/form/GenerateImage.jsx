import React, { useState } from "react";
import styled from "styled-components";
import {
  AutoAwesome,
  BookmarkBorderRounded,
  CreateRounded,
} from "@mui/icons-material";
import TextInput from "../Input/TextInput";
import Button from "../buttons/button";
import {
  GenerateImageFromPrompt,
  PublishPost,
  SavePostAsDraft,
} from "../../api";
import { useAuth } from "../../utils/AuthContext";
import ConfirmationDialog from "../ConfirmationDialog";
import FeedbackToast from "../FeedbackToast";

const Form = styled.div`
  flex: 1;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 9%;
  justify-content: center;
`;

const Top = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Title = styled.div`
  font-size: 28px;
  font-weight: 500;
  color: ${({ theme }) => theme.text_primary};
`;

const Desc = styled.div`
  font-size: 17px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_secondary};
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-size: 12px;
  font-weight: 400;
  color: ${({ theme }) => theme.text_secondary};
`;

const Actions = styled.div`
  display: flex;
  flex: 1;
  gap: 8px;
`;

const GenerateImage = ({
  createPostLoading,
  setcreatePostLoading,
  generateImageLoading,
  setGenerateImageLoading,
  post,
  setPost,
}) => {
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [confirmationAction, setConfirmationAction] = useState("");
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const generateImage = async () => {
    setGenerateImageLoading(true);
    setError("");
    await GenerateImageFromPrompt({ prompt: post.prompt })
      .then((res) => {
        setPost({
          ...post,
          photo: res?.data?.photo,
          postId: res?.data?.postId,
          isPublished: false,
        });
        setGenerateImageLoading(false);
      })
      .catch((error) => {
        setError(error?.response?.data?.message || "Image generation failed. Please try again.");
        setGenerateImageLoading(false);
      });
  };

  const requestStatusChange = (action) => {
    setError("");
    if (!post.postId || !post.photo || !post.prompt.trim()) {
      setError("Generate an image before saving or sharing it.");
      return;
    }
    setConfirmationAction(action);
  };

  const confirmStatusChange = async () => {
    if (!confirmationAction || !post.postId) return;

    setcreatePostLoading(true);
    try {
      const isPublished = confirmationAction === "publish";
      const { data } =
        isPublished
          ? await PublishPost(post.postId)
          : await SavePostAsDraft(post.postId);
      if (!data?.data?._id || data.data.isPublished !== isPublished) {
        throw new Error("The image status could not be confirmed by the server.");
      }

      setPost((currentPost) => ({ ...currentPost, isPublished }));
      setConfirmationAction("");
      setToast({
        open: true,
        severity: "success",
        message: isPublished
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
      setcreatePostLoading(false);
    }
  };

  const imageReady = Boolean(post.postId && post.photo && post.prompt.trim());
  const isPublishing = confirmationAction === "publish";

  return (
    <>
      <Form>
        <Top>
          <Title>Generate Image with prompt</Title>
          <Desc>
            Write your prompt according to the image you want to generate!
          </Desc>
        </Top>
        <Body>
          <div>
            Creating as <strong>{user.name}</strong>
          </div>
          <TextInput
            label="Image Prompt"
            placeholder="Write a detailed prompt about the image"
            name="prompt"
            textArea
            rows="8"
            value={post.prompt}
            handelChange={(e) =>
              setPost({
                ...post,
                prompt: e.target.value,
                photo: "",
                postId: "",
                isPublished: false,
              })
            }
          />
          {error && <div style={{ color: "red" }}>{error}</div>}
          Generated images are saved as drafts. Choose whether to keep the image
          private or share it to Explore.
        </Body>
        <Actions>
          <Button
            text="Generate Image"
            leftIcon={<AutoAwesome />}
            flex
            isLoading={generateImageLoading}
            isDisabled={post.prompt.trim() === "" || createPostLoading}
            onClick={() => generateImage()}
          />
          <Button
            text="Save as draft"
            leftIcon={<BookmarkBorderRounded />}
            type="secondary"
            flex
            isDisabled={!imageReady || createPostLoading}
            isLoading={createPostLoading && !isPublishing}
            onClick={() => requestStatusChange("draft")}
          />
          <Button
            text="Share to Explore"
            leftIcon={<CreateRounded />}
            type="secondary"
            flex
            isDisabled={!imageReady || createPostLoading || post.isPublished}
            isLoading={createPostLoading && isPublishing}
            onClick={() => requestStatusChange("publish")}
          />
        </Actions>
      </Form>
      <ConfirmationDialog
        open={Boolean(confirmationAction)}
        title={isPublishing ? "Share this image?" : "Save this image as a draft?"}
        message={
          isPublishing
            ? "This image will be visible to everyone in Explore. You can move it back to drafts later."
            : "This image will stay private in Content Management until you choose to share it."
        }
        confirmLabel={isPublishing ? "Share to Explore" : "Save as draft"}
        busyLabel={isPublishing ? "Sharing…" : "Saving…"}
        busy={createPostLoading}
        onCancel={() => setConfirmationAction("")}
        onConfirm={confirmStatusChange}
      />
      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast((currentToast) => ({ ...currentToast, open: false }))}
      />
    </>
  );
};

export default GenerateImage;
