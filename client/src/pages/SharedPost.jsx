import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Link, useParams } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import { GetSharedPost } from "../api";
import { normalizeImageSource } from "../utils/imageSource";

const Page = styled.main`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background:
    radial-gradient(ellipse at 15% 10%, #7654d829, transparent 38%),
    ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
`;

const Content = styled.div`
  width: min(100%, 980px);
`;

const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.text_primary};
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;

  span {
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border-radius: 10px;
    background: linear-gradient(135deg, #7350df, #d06fc2);
    color: white;
  }
`;

const PostCard = styled.article`
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
  overflow: hidden;
  border: 1px solid #ffffff1a;
  border-radius: 24px;
  background: ${({ theme }) => theme.card};
  box-shadow: 0 24px 70px #00000045;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const ImageFrame = styled.div`
  display: grid;
  min-height: 320px;
  place-items: center;
  padding: 16px;
  background: #08080d;

  img {
    display: block;
    width: 100%;
    max-height: 70vh;
    object-fit: contain;
  }

  @media (max-width: 720px) {
    min-height: 240px;

    img {
      max-height: 55vh;
    }
  }
`;

const Details = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  padding: clamp(24px, 5vw, 48px);

  h1 {
    margin: 0 0 12px;
    font-size: clamp(22px, 3vw, 32px);
    line-height: 1.2;
  }
`;

const Eyebrow = styled.div`
  margin-bottom: 10px;
  color: ${({ theme }) => theme.secondary};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
`;

const Prompt = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
`;

const Creator = styled.div`
  margin-top: 24px;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 13px;

  strong {
    color: ${({ theme }) => theme.text_primary};
  }
`;

const HomeLink = styled(Link)`
  display: inline-flex;
  align-self: flex-start;
  margin-top: 30px;
  padding: 11px 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, #7350df, #9d54d4);
  color: white;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
`;

const Message = styled.div`
  padding: 40px;
  border: 1px solid #ffffff1a;
  border-radius: 20px;
  background: ${({ theme }) => theme.card};
  color: ${({ theme }) => theme.text_secondary};
  text-align: center;
`;

const SharedPost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    GetSharedPost(id)
      .then((response) => {
        if (active) setPost(response?.data?.data);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError?.response?.data?.message ||
              "This image is unavailable or is no longer published."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <Page>
      <Content>
        <Brand to="/">
          <span>✦</span>
          VisionCraft AI
        </Brand>
        {loading ? (
          <Message>
            <CircularProgress size={28} />
          </Message>
        ) : error || !post ? (
          <Message>
            {error || "This image is unavailable or is no longer published."}
            <div>
              <HomeLink to="/">Explore VisionCraft</HomeLink>
            </div>
          </Message>
        ) : (
          <PostCard>
            <ImageFrame>
              <img
                src={normalizeImageSource(post.photo)}
                alt={post.prompt}
              />
            </ImageFrame>
            <Details>
              <Eyebrow>Shared from VisionCraft</Eyebrow>
              <h1>A little imagination, shared.</h1>
              <Prompt>{post.prompt}</Prompt>
              <Creator>
                Created by <strong>{post.name || "VisionCraft creator"}</strong>
              </Creator>
              <HomeLink to="/">Explore more creations</HomeLink>
            </Details>
          </PostCard>
        )}
      </Content>
    </Page>
  );
};

export default SharedPost;
