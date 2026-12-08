import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { AutoAwesome, CheckCircleRounded, LockRounded, PaletteRounded } from "@mui/icons-material";
import { useAuth } from "../utils/AuthContext";
import { useLocation } from "react-router-dom";
import demoAccounts from "../utils/demoAccounts";

const Page = styled.main`
  min-height: 100dvh;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(420px, 0.88fr);
  background: #f7f7fb;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

const Showcase = styled.section`
  position: relative;
  overflow: hidden;
  min-height: 100%;
  padding: clamp(32px, 6vw, 82px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #fff;
  background:
    radial-gradient(ellipse at 68% 32%, rgba(251, 174, 255, 0.7), transparent 31%),
    radial-gradient(ellipse at 33% 55%, rgba(92, 82, 246, 0.92), transparent 43%),
    linear-gradient(145deg, #191344 4%, #34206e 55%, #a34aaf 115%);

  &::before,
  &::after {
    content: "";
    position: absolute;
    pointer-events: none;
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 50%;
  }

  &::before {
    width: 590px;
    height: 590px;
    top: 16%;
    left: 18%;
  }

  &::after {
    width: 440px;
    height: 440px;
    top: 25%;
    left: 28%;
  }

  @media (max-width: 820px) {
    min-height: 340px;
    padding: 28px;

    &::before {
      width: 320px;
      height: 320px;
      top: 15%;
      left: 44%;
    }

    &::after {
      width: 230px;
      height: 230px;
      top: 25%;
      left: 54%;
    }
  }
`;

const Brand = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.5px;
`;

const BrandMark = styled.span`
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(12px);
`;

const Artwork = styled.div`
  position: absolute;
  top: 24%;
  left: 28%;
  width: clamp(210px, 26vw, 350px);
  aspect-ratio: 0.88;
  transform: rotate(-7deg);
  border: 1px solid rgba(255, 255, 255, 0.38);
  border-radius: 27px;
  background:
    radial-gradient(ellipse at 54% 37%, rgba(255, 240, 194, 0.98) 0 7%, transparent 8%),
    radial-gradient(ellipse at 55% 43%, #fa9bba 0 19%, transparent 20%),
    radial-gradient(ellipse at 35% 64%, #6268f1 0 25%, transparent 26%),
    radial-gradient(ellipse at 77% 73%, #f8ba74 0 22%, transparent 23%),
    linear-gradient(150deg, #b27bff, #4148aa 58%, #22214b);
  box-shadow: 0 30px 90px rgba(13, 9, 43, 0.42), inset 0 0 50px rgba(255, 255, 255, 0.13);

  &::before {
    content: "DREAM IN COLOR";
    position: absolute;
    left: 20px;
    bottom: 20px;
    color: rgba(255, 255, 255, 0.85);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 3px;
  }

  @media (max-width: 820px) {
    width: 170px;
    top: 24%;
    left: auto;
    right: 12%;
  }

  @media (max-width: 480px) {
    display: none;
  }
`;

const ArtNote = styled.div`
  position: absolute;
  z-index: 1;
  top: 49%;
  right: 12%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 15px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  border-radius: 15px;
  background: rgba(28, 22, 72, 0.54);
  backdrop-filter: blur(15px);
  font-size: 12px;
  box-shadow: 0 12px 35px rgba(13, 9, 43, 0.2);

  @media (max-width: 820px) {
    top: auto;
    right: 8%;
    bottom: 23%;
  }

  @media (max-width: 480px) {
    display: none;
  }
`;

const ShowcaseCopy = styled.div`
  position: relative;
  z-index: 1;
  max-width: 470px;
  margin-top: auto;
  padding-top: 40px;

  h1 {
    margin: 0;
    font-size: clamp(34px, 4.2vw, 58px);
    line-height: 1.08;
    letter-spacing: -2.6px;
  }

  p {
    max-width: 390px;
    margin: 19px 0 0;
    color: rgba(255, 255, 255, 0.76);
    font-size: 15px;
    line-height: 1.75;
  }

  @media (max-width: 820px) {
    max-width: 55%;
    padding-top: 52px;

    h1 {
      font-size: 35px;
    }

    p {
      font-size: 13px;
    }
  }

  @media (max-width: 480px) {
    max-width: 100%;
    padding-top: 28px;

    h1 {
      font-size: 32px;
    }

    p {
      margin-top: 10px;
    }
  }
`;

const FormSide = styled.section`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px clamp(28px, 7vw, 92px);
`;

const FormWrap = styled.div`
  width: 100%;
  max-width: 410px;
`;

const Eyebrow = styled.div`
  margin-bottom: 12px;
  color: #7553d5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.8px;
  text-transform: uppercase;
`;

const Heading = styled.h2`
  margin: 0;
  color: #211d35;
  font-size: clamp(29px, 3vw, 36px);
  letter-spacing: -1.5px;
`;

const Subheading = styled.p`
  margin: 9px 0 26px;
  color: #79778b;
  font-size: 14px;
  line-height: 1.6;
`;

const RoleSwitch = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
  padding: 5px;
  border: 1px solid #eeedf4;
  border-radius: 14px;
  background: #efeff5;
`;

const RoleButton = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  min-height: 43px;
  border: 0;
  border-radius: 10px;
  color: ${({ $active }) => ($active ? "#382576" : "#828094")};
  background: ${({ $active }) => ($active ? "#fff" : "transparent")};
  box-shadow: ${({ $active }) => ($active ? "0 2px 8px #2c205214" : "none")};
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 24px;
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 7px;
  color: #3a374d;
  font-size: 12px;
  font-weight: 600;

  input {
    width: 100%;
    box-sizing: border-box;
    height: 48px;
    padding: 0 14px;
    border: 1px solid #e6e4ed;
    border-radius: 11px;
    outline: none;
    color: #242137;
    background: #fff;
    font: inherit;
    font-size: 13px;
    transition: border-color 0.18s ease, box-shadow 0.18s ease;
  }

  input::placeholder {
    color: #aaa8b6;
    font-weight: 400;
  }

  input:focus {
    border-color: #8d6ce3;
    box-shadow: 0 0 0 3px #8d6ce31c;
  }
`;

const ErrorMessage = styled.div`
  padding: 11px 13px;
  border: 1px solid #f4cdce;
  border-radius: 10px;
  color: #9f353a;
  background: #fff1f1;
  font-size: 12px;
`;

const Submit = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  height: 49px;
  margin-top: 5px;
  border: 0;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(105deg, #6546d3, #9367e5);
  box-shadow: 0 9px 20px #7958d333;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 12px 25px #7958d344;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.7;
  }
`;

const ToggleMode = styled.p`
  margin: 21px 0 0;
  color: #79778b;
  text-align: center;
  font-size: 12px;

  button {
    padding: 0;
    border: 0;
    color: #6848cd;
    background: none;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
`;

const DemoAccounts = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px 14px;
  margin-top: 20px;
  color: #79778b;
  font-size: 11px;
`;

const DemoHeading = styled.div`
  display: inline;
`;

const DemoAccount = styled.button`
  padding: 0;
  border: 0;
  color: #6848cd;
  background: transparent;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;

  &:hover {
    color: #4a2ca6;
  }
`;

const Safety = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin-top: 27px;
  color: #9997a7;
  font-size: 10px;
`;

const LoginPage = ({ initialRegistration = false }) => {
  const { signIn, signUp } = useAuth();
  const location = useLocation();
  const [role, setRole] = useState("user");
  const [isRegistering, setIsRegistering] = useState(initialRegistration);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const account = demoAccounts.find(
      (demoAccount) => demoAccount.role === location.state?.demoAccount
    );
    if (account) {
      setRole(account.role);
      setIsRegistering(false);
      setEmail(account.email);
      setPassword(account.password);
    }
  }, [location.state]);

  const selectRole = (nextRole) => {
    setRole(nextRole);
    setError("");
  };

  const fillDemoAccount = (account) => {
    setRole(account.role);
    setIsRegistering(false);
    setEmail(account.email);
    setPassword(account.password);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isRegistering) {
        await signUp({
          name,
          email,
          password,
          role: role === "admin" ? "admin" : "user",
          setupKey: role === "admin" ? setupKey : undefined,
        });
      } else {
        await signIn({ email, password, role });
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "We couldn't sign you in. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page>
      <Showcase aria-label="VisionCraft AI">
        <Brand>
          <BrandMark>
            <AutoAwesome fontSize="small" />
          </BrandMark>
          VisionCraft <span style={{ fontWeight: 400 }}>AI</span>
        </Brand>
        <Artwork aria-hidden="true" />
        <ArtNote>
          <PaletteRounded fontSize="small" />
          Your next idea is one prompt away
        </ArtNote>
        <ShowcaseCopy>
          <h1>{role === "admin" ? "The studio is yours." : "Make imagination visible."}</h1>
          <p>
            {role === "admin"
              ? "Step into your creator control room and bring the whole community's ideas to life."
              : "Turn a little spark of an idea into something wonderfully unexpected."}
          </p>
        </ShowcaseCopy>
      </Showcase>

      <FormSide>
        <FormWrap>
          <Eyebrow>{role === "admin" ? "Studio access" : "Your creative space"}</Eyebrow>
          <Heading>{isRegistering ? "Create your account" : "Welcome back"}</Heading>
          <Subheading>
            {isRegistering
              ? role === "admin"
                ? "Register the studio's first administrator with its setup key."
                : "Create your editor account and start sharing something amazing."
              : role === "admin"
                ? "Sign in with your administrator credentials."
                : "Sign in to pick up where your imagination left off."}
          </Subheading>

          <RoleSwitch aria-label="Choose account type">
            <RoleButton
              type="button"
              $active={role === "user"}
              aria-pressed={role === "user"}
              onClick={() => selectRole("user")}
            >
              <AutoAwesome fontSize="small" /> Editor
            </RoleButton>
            <RoleButton
              type="button"
              $active={role === "admin"}
              aria-pressed={role === "admin"}
              onClick={() => selectRole("admin")}
            >
              <LockRounded fontSize="small" /> Admin
            </RoleButton>
          </RoleSwitch>

          <Form onSubmit={handleSubmit}>
            {isRegistering && (
              <Field>
                Your name
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="What should we call you?"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={60}
                  required
                />
              </Field>
            )}
            {isRegistering && role === "admin" && (
              <Field>
                Administrator setup key
                <input
                  type="password"
                  name="setupKey"
                  autoComplete="off"
                  placeholder="Enter the key configured on the server"
                  value={setupKey}
                  onChange={(event) => setSetupKey(event.target.value)}
                  required
                />
              </Field>
            )}
            <Field>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                required
              />
            </Field>
            <Field>
              Password
              <input
                type="password"
                name="password"
                autoComplete={isRegistering ? "new-password" : "current-password"}
                placeholder={isRegistering ? "At least 8 characters" : "Enter your password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={isRegistering ? 8 : undefined}
                maxLength={128}
                required
              />
            </Field>

            {error && <ErrorMessage role="alert">{error}</ErrorMessage>}
            <Submit type="submit" disabled={submitting}>
              {submitting
                ? "Just a moment..."
                : isRegistering
                  ? "Create my account"
                  : role === "admin"
                    ? "Enter the studio"
                    : "Sign in to your studio"}
              {!submitting && <AutoAwesome fontSize="small" />}
            </Submit>
          </Form>

          <ToggleMode>
            {isRegistering ? "Already have an account? " : "New to VisionCraft? "}
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError("");
              }}
            >
              {isRegistering ? "Sign in" : "Create an account"}
            </button>
          </ToggleMode>

          {demoAccounts.length > 0 && !isRegistering && (
            <DemoAccounts aria-label="Development demo accounts">
              <DemoHeading>Want a quick look?</DemoHeading>
              {demoAccounts
                .filter((account) => account.role === role)
                .map((account) => (
                <DemoAccount
                  key={account.role}
                  type="button"
                  onClick={() => fillDemoAccount(account)}
                >
                  Try {account.label.replace(" demo", "")} demo
                </DemoAccount>
                ))}
            </DemoAccounts>
          )}

          <Safety>
            <CheckCircleRounded style={{ fontSize: 14 }} />
            Secure access · Your account, your creations
          </Safety>
        </FormWrap>
      </FormSide>
    </Page>
  );
};

export default LoginPage;
