import React, { useState } from "react";
import styled from "styled-components";
import { AccountCircleRounded, SaveRounded, VerifiedUserRounded } from "@mui/icons-material";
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

const Layout = styled.div`
  width: min(940px, 100%);
  margin: 0 auto;
`;

const Heading = styled.div`
  margin-bottom: 24px;

  span {
    color: #bca2ff;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
  }

  h1 {
    margin: 8px 0;
    color: ${({ theme }) => theme.text_primary};
    font-size: clamp(29px, 4vw, 40px);
    letter-spacing: -1.6px;
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.text_secondary};
    font-size: 13px;
  }
`;

const ProfileLayout = styled.div`
  display: grid;
  grid-template-columns: minmax(210px, 0.75fr) minmax(0, 1.35fr);
  gap: 18px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

const IdentityCard = styled.section`
  align-self: start;
  padding: 22px;
  border: 1px solid #ffffff16;
  border-radius: 16px;
  background: linear-gradient(145deg, #222131, #191a24);
  text-align: center;

  h2 {
    margin: 12px 0 4px;
    color: #f3f0fa;
    font-size: 16px;
  }

  p {
    margin: 0;
    overflow-wrap: anywhere;
    color: #a7a4b3;
    font-size: 11px;
  }
`;

const Avatar = styled.div`
  width: 66px;
  height: 66px;
  display: grid;
  place-items: center;
  margin: 0 auto;
  border: 1px solid #ffffff30;
  border-radius: 22px;
  color: #fff;
  background: linear-gradient(135deg, #7350df, #d06fc2);
  font-size: 24px;
  font-weight: 700;
`;

const Role = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: 15px;
  padding: 6px 9px;
  border: 1px solid #9a7ce940;
  border-radius: 20px;
  color: #d3c4ff;
  background: #7958d312;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.8px;
`;

const Form = styled.form`
  display: grid;
  gap: 15px;
  padding: 22px;
  border: 1px solid #ffffff16;
  border-radius: 16px;
  background: #1b1c26;
`;

const Field = styled.label`
  display: grid;
  gap: 7px;
  color: #ccc8d9;
  font-size: 11px;
  font-weight: 600;

  input {
    width: 100%;
    height: 42px;
    padding: 0 12px;
    border: 1px solid #ffffff24;
    border-radius: 9px;
    outline: none;
    color: #f4f1fb;
    background: #11121a;
    font: inherit;
    font-size: 12px;
  }

  input:focus {
    border-color: #9c7ce7;
    box-shadow: 0 0 0 3px #8d6ce31c;
  }

  input:disabled {
    color: #aaa6b5;
    cursor: not-allowed;
  }
`;

const Divider = styled.div`
  height: 1px;
  margin: 2px 0;
  background: #ffffff14;
`;

const Message = styled.div`
  padding: 10px 12px;
  border: 1px solid ${({ $error }) => ($error ? "#b35b6850" : "#53c99b40")};
  border-radius: 9px;
  color: ${({ $error }) => ($error ? "#ffb5bd" : "#8de1c1")};
  background: ${({ $error }) => ($error ? "#9e334414" : "#53c99b10")};
  font-size: 11px;
`;

const Submit = styled.button`
  justify-self: end;
  display: inline-flex;
  align-items: center;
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
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

const MyProfile = () => {
  const { user, updateProfile } = useAuth();
  const isDemo = user.id.startsWith("demo-");
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      await updateProfile({ name, email, currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setMessage("Your profile has been updated.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Your profile couldn't be updated. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page>
      <Layout>
        <Heading>
          <span>{user.role === "admin" ? "Administrator workspace" : "Editor workspace"}</span>
          <h1>My Profile</h1>
          <p>Manage your account details and keep your profile up to date.</p>
        </Heading>
        <ProfileLayout>
          <IdentityCard>
            <Avatar>{user.name?.charAt(0) || <AccountCircleRounded />}</Avatar>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <Role>
              <VerifiedUserRounded style={{ fontSize: 13 }} />
              {user.role === "admin" ? "ADMIN ACCOUNT" : "EDITOR ACCOUNT"}
            </Role>
          </IdentityCard>

          <Form onSubmit={handleSubmit}>
            {isDemo && (
              <Message>
                Demo profiles are read-only. Register an Editor account to manage your details.
              </Message>
            )}
            <Field>
              Display name
              <input
                type="text"
                autoComplete="name"
                value={name}
                maxLength={60}
                disabled={isDemo || saving}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </Field>
            <Field>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                maxLength={254}
                disabled={isDemo || saving}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </Field>
            <Divider />
            <Field>
              Current password
              <input
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                disabled={isDemo || saving}
                onChange={(event) => setCurrentPassword(event.target.value)}
                placeholder="Required to change email or password"
              />
            </Field>
            <Field>
              New password
              <input
                type="password"
                autoComplete="new-password"
                value={newPassword}
                minLength={8}
                maxLength={128}
                disabled={isDemo || saving}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Leave blank to keep your current password"
              />
            </Field>
            {error && <Message $error role="alert">{error}</Message>}
            {message && <Message role="status">{message}</Message>}
            <Submit type="submit" disabled={isDemo || saving}>
              <SaveRounded style={{ fontSize: 15 }} />
              {saving ? "Saving…" : "Save profile"}
            </Submit>
          </Form>
        </ProfileLayout>
      </Layout>
    </Page>
  );
};

export default MyProfile;
