import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  ArrowBackIosNewRounded,
  ArrowForwardRounded,
  ArrowForwardIosRounded,
  AutoAwesome,
  BrushRounded,
  PaletteRounded,
  ShareRounded,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { GetPosts } from "../api";
import { normalizeImageSource } from "../utils/imageSource";

const Page = styled.main`
  min-height: 100dvh;
  overflow: hidden;
  color: #f9f8ff;
  background: #10101a;
`;

const Header = styled.header`
  position: relative;
  z-index: 2;
  width: min(1160px, calc(100% - 64px));
  height: 82px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;

  @media (max-width: 600px) {
    width: calc(100% - 36px);
    height: 70px;
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.5px;
`;

const BrandMark = styled.span`
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border: 1px solid #ffffff36;
  border-radius: 12px;
  color: #fff;
  background: linear-gradient(135deg, #8261f5, #e678bd);
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const HeaderButton = styled.button`
  padding: 10px 15px;
  border: 1px solid ${({ $primary }) => ($primary ? "transparent" : "#ffffff30")};
  border-radius: 10px;
  color: white;
  background: ${({ $primary }) =>
    $primary ? "linear-gradient(110deg, #7958ed, #bc65d5)" : "transparent"};
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease;

  &:hover {
    transform: translateY(-1px);
    border-color: #bdaaff;
  }
`;

const Hero = styled.section`
  position: relative;
  width: min(1160px, calc(100% - 64px));
  min-height: 590px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 0.92fr;
  align-items: center;
  gap: 32px;
  padding: 42px 0 78px;

  &::before {
    content: "";
    position: absolute;
    top: -20%;
    right: -24%;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, #8147dc37, transparent 70%);
    pointer-events: none;
  }

  @media (max-width: 780px) {
    width: min(620px, calc(100% - 40px));
    min-height: auto;
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 53px 0 50px;
  }
`;

const HeroCopy = styled.div`
  position: relative;
  z-index: 1;

  h1 {
    max-width: 620px;
    margin: 18px 0;
    font-size: clamp(47px, 6.4vw, 78px);
    line-height: 0.99;
    letter-spacing: -5px;
  }

  h1 span {
    color: transparent;
    background: linear-gradient(95deg, #bbabff 8%, #ff9ed6 60%, #ffc17a);
    background-clip: text;
  }

  p {
    max-width: 480px;
    margin: 0;
    color: #aaa8bc;
    font-size: 15px;
    line-height: 1.8;
  }

  @media (max-width: 600px) {
    h1 {
      font-size: 53px;
      letter-spacing: -3.5px;
    }

    p {
      font-size: 14px;
    }
  }
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #cfbaff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.9px;
  text-transform: uppercase;
`;

const HeroActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 11px;
  margin-top: 26px;
`;

const HeroButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 47px;
  padding: 0 18px;
  border: 1px solid ${({ $primary }) => ($primary ? "transparent" : "#ffffff32")};
  border-radius: 11px;
  color: white;
  background: ${({ $primary }) =>
    $primary ? "linear-gradient(110deg, #7958ed, #bc65d5)" : "#ffffff08"};
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px #8755df30;
  }
`;

const Note = styled.div`
  margin-top: 17px;
  color: #777589;
  font-size: 10px;
`;

const Visual = styled.div`
  position: relative;
  display: grid;
  min-height: 410px;
  place-items: center;
  perspective: 900px;

  @media (max-width: 780px) {
    min-height: 350px;
  }
`;

const Canvas = styled.div`
  position: relative;
  width: min(350px, 76vw);
  aspect-ratio: 0.92;
  overflow: hidden;
  transform: rotate(3deg);
  border: 1px solid #ffffff36;
  border-radius: 28px;
  background:
    radial-gradient(ellipse at 63% 28%, #ffd994 0 5%, transparent 5.5%),
    radial-gradient(ellipse at 60% 38%, #ec7ea6 0 17%, transparent 17.5%),
    radial-gradient(ellipse at 35% 63%, #6268e8 0 24%, transparent 24.5%),
    radial-gradient(ellipse at 78% 72%, #ee9a73 0 23%, transparent 23.5%),
    linear-gradient(145deg, #a27bff, #4a43ae 53%, #222145);
  box-shadow: 0 35px 100px #05040e99, inset 0 0 55px #ffffff20;

  &::before {
    content: "";
    position: absolute;
    inset: 12px;
    border: 1px solid #ffffff38;
    border-radius: 20px;
  }

  &::after {
    content: "IMAGINATION, UNFILTERED";
    position: absolute;
    right: 24px;
    bottom: 24px;
    color: #ffffffc7;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 2px;
  }
`;

const Orbit = styled.div`
  position: absolute;
  width: 430px;
  aspect-ratio: 1;
  border: 1px solid #e8d8ff28;
  border-radius: 50%;
  transform: rotateX(68deg) rotateZ(-20deg);
`;

const FloatCard = styled.div`
  position: absolute;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 14px;
  border: 1px solid #ffffff30;
  border-radius: 13px;
  color: #f4efff;
  background: #211b3cd9;
  box-shadow: 0 14px 40px #09071366;
  backdrop-filter: blur(14px);
  font-size: 10px;
  font-weight: 600;

  ${({ $corner }) =>
    $corner === "top"
      ? "top: 14%; right: 0;"
      : "bottom: 12%; left: 0;"}
`;

const Section = styled.section`
  border-top: 1px solid #ffffff13;
  background: #15151f;
`;

const SectionInner = styled.div`
  width: min(1160px, calc(100% - 64px));
  margin: 0 auto;
  padding: 63px 0;

  @media (max-width: 600px) {
    width: calc(100% - 40px);
    padding: 45px 0;
  }
`;

const SectionTitle = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 25px;

  h2 {
    margin: 0;
    font-size: clamp(24px, 3vw, 34px);
    letter-spacing: -1.2px;
  }

  p {
    max-width: 360px;
    margin: 0;
    color: #9290a3;
    font-size: 12px;
    line-height: 1.6;
  }

  @media (max-width: 700px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const GallerySection = styled.section`
  overflow: hidden;
  border-top: 1px solid #ffffff13;
  background:
    radial-gradient(ellipse at 50% 100%, #6840a51c, transparent 56%),
    #10101a;
`;

const GalleryHeading = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 27px;

  h2 {
    margin: 10px 0 0;
    color: #f9f8ff;
    font-size: clamp(27px, 4vw, 42px);
    letter-spacing: -1.7px;
  }

  p {
    max-width: 360px;
    margin: 0 0 3px;
    color: #9290a3;
    font-size: 12px;
    line-height: 1.7;
  }

  @media (max-width: 700px) {
    align-items: flex-start;
    flex-direction: column;
  }
`;

const GalleryControls = styled.div`
  display: flex;
  gap: 9px;
`;

const GalleryArrow = styled.button`
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid #ffffff27;
  border-radius: 50%;
  color: #f7f3ff;
  background: #ffffff09;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease, border-color 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: #b89aff;
    background: #9369d82b;
  }
`;

const GalleryTrack = styled.div`
  display: grid;
  grid-auto-columns: minmax(240px, 31%);
  grid-auto-flow: column;
  gap: 17px;
  overflow-x: auto;
  padding: 5px 2px 22px;
  scroll-behavior: smooth;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (max-width: 760px) {
    grid-auto-columns: minmax(240px, 48%);
  }

  @media (max-width: 540px) {
    grid-auto-columns: minmax(250px, 84%);
  }

  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
`;

const GalleryCard = styled.article`
  position: relative;
  aspect-ratio: 0.91;
  overflow: hidden;
  scroll-snap-align: start;
  border: 1px solid #ffffff20;
  border-radius: 19px;
  background: #20202c;
  box-shadow: 0 18px 38px #00000030;
  transform: translateY(0);
  transition: transform 0.32s ease, box-shadow 0.32s ease;

  &:hover {
    z-index: 1;
    transform: translateY(-7px) scale(1.015);
    box-shadow: 0 28px 55px #00000060;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover {
      transform: none;
    }
  }
`;

const GalleryImage = styled.img`
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);

  ${GalleryCard}:hover & {
    transform: scale(1.07);
  }
`;

const GalleryCaption = styled.div`
  position: absolute;
  inset: auto 0 0;
  padding: 46px 16px 16px;
  color: #fff;
  background: linear-gradient(transparent, #090913e8 38%);
`;

const GalleryPrompt = styled.p`
  display: -webkit-box;
  overflow: hidden;
  margin: 0 0 12px;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.55;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const GalleryAuthor = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ddd9ed;
  font-size: 10px;
  font-weight: 600;
`;

const GalleryAvatar = styled.span`
  width: 25px;
  height: 25px;
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  color: white;
  background: linear-gradient(135deg, #8261f5, #e678bd);
  font-size: 10px;
  text-transform: uppercase;
`;

const GalleryStatus = styled.div`
  padding: 36px 0 18px;
  color: #aaa7bb;
  font-size: 13px;
  text-align: center;

  button {
    margin-left: 7px;
    padding: 0;
    border: 0;
    color: #d3baff;
    background: none;
    font: inherit;
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
  }
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  @media (max-width: 650px) {
    grid-template-columns: 1fr;
  }
`;

const Feature = styled.div`
  padding: 20px;
  border: 1px solid #ffffff12;
  border-radius: 15px;
  background: #ffffff05;

  svg {
    color: #c1a0ff;
  }

  h3 {
    margin: 13px 0 7px;
    font-size: 13px;
  }

  p {
    margin: 0;
    color: #9290a3;
    font-size: 11px;
    line-height: 1.7;
  }
`;

const Footer = styled.footer`
  padding: 22px 24px;
  border-top: 1px solid #ffffff12;
  color: #747285;
  text-align: center;
  font-size: 10px;
`;

const Landing = () => {
  const navigate = useNavigate();
  const galleryRef = useRef(null);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoadingPosts(true);
    setPostsError("");

    GetPosts()
      .then(({ data }) => {
        if (!active) return;
        if (!Array.isArray(data?.data)) {
          setPosts([]);
          setPostsError("The community gallery returned an unexpected response.");
          return;
        }
        setPosts(data.data);
      })
      .catch((error) => {
        if (!active) return;
        setPostsError(
          error.response?.data?.message ||
            "The community gallery couldn't load. Please try again."
        );
      })
      .finally(() => {
        if (active) setLoadingPosts(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const scrollGallery = (direction) => {
    const track = galleryRef.current;
    if (!track) return;

    const card = track.querySelector("[data-gallery-card]");
    const distance = card ? card.getBoundingClientRect().width + 17 : 320;
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  };

  return (
    <Page>
      <Header>
        <Brand>
          <BrandMark>
            <AutoAwesome fontSize="small" />
          </BrandMark>
          VisionCraft AI
        </Brand>
        <HeaderActions>
          <HeaderButton type="button" onClick={() => navigate("/login")}>
            Sign in
          </HeaderButton>
          <HeaderButton
            type="button"
            $primary
            onClick={() => navigate("/register")}
          >
            Get started
          </HeaderButton>
        </HeaderActions>
      </Header>

      <Hero>
        <HeroCopy>
          <Eyebrow>
            <AutoAwesome style={{ fontSize: 15 }} />
            A little imagination goes a long way
          </Eyebrow>
          <h1>
            Make your wildest ideas <span>visible.</span>
          </h1>
          <p>
            Give your thoughts a prompt. Get a whole new world back. Create,
            collect, and share AI-made art with the VisionCraft community.
          </p>
          <HeroActions>
            <HeroButton
              type="button"
              $primary
              onClick={() => navigate("/register")}
            >
              Start creating <ArrowForwardRounded fontSize="small" />
            </HeroButton>
            <HeroButton type="button" onClick={() => navigate("/login")}>
              I have an account
            </HeroButton>
          </HeroActions>
          <Note>Free to explore · Made for the creatively curious</Note>
        </HeroCopy>

        <Visual aria-label="Colorful abstract AI-generated artwork">
          <Orbit />
          <Canvas />
          <FloatCard $corner="top">
            <PaletteRounded fontSize="small" />
            From a prompt to a masterpiece
          </FloatCard>
          <FloatCard $corner="bottom">
            <AutoAwesome fontSize="small" />
            Your next idea is taking shape
          </FloatCard>
        </Visual>
      </Hero>

      <GallerySection aria-labelledby="community-gallery-title">
        <SectionInner>
          <GalleryHeading>
            <div>
              <Eyebrow>
                <PaletteRounded style={{ fontSize: 14 }} />
                Community gallery
              </Eyebrow>
              <h2 id="community-gallery-title">Made by imagination.</h2>
            </div>
            {posts.length > 0 && !loadingPosts && !postsError && (
              <GalleryControls aria-label="Gallery controls">
                <GalleryArrow
                  type="button"
                  aria-label="Scroll to previous images"
                  onClick={() => scrollGallery(-1)}
                >
                  <ArrowBackIosNewRounded style={{ fontSize: 15 }} />
                </GalleryArrow>
                <GalleryArrow
                  type="button"
                  aria-label="Scroll to more images"
                  onClick={() => scrollGallery(1)}
                >
                  <ArrowForwardIosRounded style={{ fontSize: 15 }} />
                </GalleryArrow>
              </GalleryControls>
            )}
          </GalleryHeading>

          {loadingPosts ? (
            <GalleryStatus role="status">Gathering a little inspiration…</GalleryStatus>
          ) : postsError ? (
            <GalleryStatus role="alert">
              {postsError}
              <button type="button" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
                Try again
              </button>
            </GalleryStatus>
          ) : posts.length > 0 ? (
            <GalleryTrack
              ref={galleryRef}
              aria-label="Community images. Scroll horizontally to explore."
              tabIndex={0}
            >
              {posts.map((post, index) => (
                <GalleryCard key={post._id || `${post.photo}-${index}`} data-gallery-card>
                  <GalleryImage
                    src={normalizeImageSource(post.photo)}
                    alt={post.prompt || "Community AI artwork"}
                    loading="lazy"
                  />
                  <GalleryCaption>
                    <GalleryPrompt>{post.prompt}</GalleryPrompt>
                    <GalleryAuthor>
                      <GalleryAvatar>{post.name?.charAt(0) || "V"}</GalleryAvatar>
                      {post.name || "VisionCraft creator"}
                    </GalleryAuthor>
                  </GalleryCaption>
                </GalleryCard>
              ))}
            </GalleryTrack>
          ) : (
            <GalleryStatus>
              The gallery is waiting for its first creation.
              <button type="button" onClick={() => navigate("/register")}>
                Be the first to create
              </button>
            </GalleryStatus>
          )}
        </SectionInner>
      </GallerySection>

      <Section>
        <SectionInner>
          <SectionTitle>
            <div>
              <Eyebrow>Think it. Make it.</Eyebrow>
              <h2 style={{ marginTop: 10 }}>Your imagination, in good company.</h2>
            </div>
            <p>
              From the first spark to the final share, your next favorite
              creation is only a few clicks away.
            </p>
          </SectionTitle>
          <FeatureGrid>
            <Feature>
              <BrushRounded />
              <h3>Dream it into pixels</h3>
              <p>Describe a scene in your own words and watch your idea take shape.</p>
            </Feature>
            <Feature>
              <PaletteRounded />
              <h3>Explore your style</h3>
              <p>Try unexpected concepts, colors, and worlds with every new prompt.</p>
            </Feature>
            <Feature>
              <ShareRounded />
              <h3>Share the spark</h3>
              <p>Post your favorite creations and discover what the community makes.</p>
            </Feature>
          </FeatureGrid>
        </SectionInner>
      </Section>

      <Footer>VisionCraft AI · Make a little something wonderful.</Footer>
    </Page>
  );
};

export default Landing;
