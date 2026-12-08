import React, { useState } from "react";
import styled from "styled-components";
import FileSaver from "file-saver";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { Avatar, IconButton } from "@mui/material";
import { DownloadRounded, ShareRounded } from "@mui/icons-material";
import FeedbackToast from "../FeedbackToast";
import { normalizeImageSource } from "../../utils/imageSource";

const Card = styled.div`
  position: relative;
  display: flex;
  overflow: hidden;
  background: ${({ theme }) => theme.card};
  border-radius: 20px;
  box-shadow: 1px 2px 40px 8px ${({ theme }) => theme.black + 60};
  gap: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  &:hover {
    box-shadow: 1px 2px 40px 8px ${({ theme }) => theme.black + 80};
    scale: 1.05;
  }
  &:nth-child(7n + 1) {
    grid-column: auto/span 2;
    grid-row: auto/span 2;
  }
`;

const HoverOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: stretch;
  gap: 10px;
  justify-content: flex-end;
  flex-direction: column;
  background: linear-gradient(
    180deg,
    rgba(8, 8, 14, 0.02) 20%,
    rgba(8, 8, 14, 0.56) 57%,
    rgba(8, 8, 14, 0.88) 100%
  );
  border-radius: inherit;
  opacity: 0;
  padding: 14px;
  transition: opacity 0.3s ease;
  color: ${({ theme }) => theme.white};

  @media (hover: none) {
    opacity: 1;
  }

  ${Card}:hover & {
    opacity: 1;
  }
`;

const Prompt = styled.div`
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: ${({ theme }) => theme.white};
  font-size: clamp(11px, 1vw, 13px);
  font-weight: 500;
  line-height: 1.5;
  text-shadow: 0 1px 5px #000000a6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
`;
const Author = styled.div`
  display: flex;
  min-width: 0;
  gap: 8px;
  align-items: center;
  color: ${({ theme }) => theme.white};
  font-size: 12px;
  font-weight: 600;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const ImageCard = ({ item, heights }) => {
  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleShare = async (event) => {
    event.stopPropagation();

    if (!item?._id) {
      setToast({
        open: true,
        message: "This image does not have a shareable link.",
        severity: "error",
      });
      return;
    }

    const shareUrl = new URL(
      `/share/${encodeURIComponent(item._id)}`,
      window.location.origin
    ).toString();

    try {
      if (navigator.share) {
        await navigator.share({
          title: "VisionCraft creation",
          text: item?.prompt || "Check out this image on VisionCraft AI.",
          url: shareUrl,
        });
        setToast({
          open: true,
          message: "Image link shared.",
          severity: "success",
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setToast({
          open: true,
          message: "Share link copied to clipboard.",
          severity: "success",
        });
      } else {
        throw new Error("Sharing is not supported in this browser.");
      }
    } catch (error) {
      if (error?.name === "AbortError") return;
      setToast({
        open: true,
        message: error?.message || "Could not share this image link.",
        severity: "error",
      });
    }
  };

  return (
    <>
      <Card>
        <LazyLoadImage
          alt={item?.prompt}
          width="100%"
          src={normalizeImageSource(item?.photo)}
          style={{ borderRadius: "12px" }}
        />
        <HoverOverlay>
          <Prompt>{item?.prompt}</Prompt>
          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Author>
              <Avatar
                sx={{
                  background: "linear-gradient(135deg, #7350df, #d06fc2)",
                  width: "30px",
                  height: "30px",
                  fontSize: "12px",
                }}
              >
                {item?.name?.charAt(0) || "V"}
              </Avatar>{" "}
              <span>{item?.name || "VisionCraft creator"}</span>
            </Author>
            <div style={{ display: "flex", flex: "0 0 auto", gap: 2 }}>
              <IconButton
                aria-label="Share image link"
                title="Share image link"
                size="small"
                onClick={handleShare}
                sx={{ color: "white" }}
              >
                <ShareRounded fontSize="small" />
              </IconButton>
              <IconButton
                aria-label="Download image"
                title="Download image"
                size="small"
                onClick={() =>
                  FileSaver.saveAs(
                    normalizeImageSource(item?.photo),
                    "download.jpg"
                  )
                }
                sx={{ color: "white" }}
              >
                <DownloadRounded fontSize="small" />
              </IconButton>
            </div>
          </div>
        </HoverOverlay>
      </Card>
      <FeedbackToast
        open={toast.open}
        message={toast.message}
        severity={toast.severity}
        onClose={() => setToast((current) => ({ ...current, open: false }))}
      />
    </>
  );
};

export default ImageCard;
