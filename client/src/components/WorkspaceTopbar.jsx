import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";
import {
  AccountCircleRounded,
  KeyboardArrowDownRounded,
  LogoutRounded,
} from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";

const Header = styled.header`
  z-index: 15;
  display: flex;
  flex: 0 0 72px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;
  height: 72px;
  padding: 0 30px;
  border-bottom: 1px solid #ffffff12;
  background: #1b1b25;

  @media (max-width: 600px) {
    flex-basis: 62px;
    height: 62px;
    padding: 0 15px;
  }
`;

const PageHeading = styled.div`
  min-width: 0;

  span {
    display: block;
    margin-bottom: 3px;
    color: #8e8b9e;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 1.2px;
    text-transform: uppercase;
  }

  h1 {
    overflow: hidden;
    margin: 0;
    color: #f3f0fa;
    font-size: 15px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const AccountArea = styled.div`
  position: relative;
  flex: 0 0 auto;
`;

const AccountButton = styled.button`
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 5px 8px 5px 5px;
  border: 1px solid ${({ $open }) => ($open ? "#9d81df77" : "#ffffff20")};
  border-radius: 30px;
  color: #f1eef8;
  background: ${({ $open }) => ($open ? "#ffffff12" : "#ffffff07")};
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;

  &:hover {
    border-color: #9d81df77;
    background: #ffffff10;
  }

  &:focus-visible {
    outline: 2px solid #bca2ff;
    outline-offset: 3px;
  }
`;

const Avatar = styled.span`
  display: grid;
  flex: 0 0 36px;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid #ffffff42;
  border-radius: 50%;
  color: white;
  background: linear-gradient(135deg, #7350df, #d06fc2);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

const AccountName = styled.span`
  max-width: 150px;
  overflow: hidden;
  color: #dedbe7;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;

  @media (max-width: 520px) {
    display: none;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 40;
  width: 238px;
  padding: 8px;
  border: 1px solid #ffffff1c;
  border-radius: 14px;
  background: #20202c;
  box-shadow: 0 20px 50px #00000070;
  animation: dropdown-arrive 0.16s ease-out;

  @keyframes dropdown-arrive {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const UserSummary = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 9px 13px;
  border-bottom: 1px solid #ffffff12;
`;

const SummaryText = styled.div`
  min-width: 0;

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: #f1eef8;
    font-size: 11px;
  }

  span {
    margin-top: 3px;
    color: #9996a8;
    font-size: 9px;
  }
`;

const MenuItem = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-top: 4px;
  padding: 10px 9px;
  border: 0;
  border-radius: 9px;
  color: ${({ $danger }) => ($danger ? "#ffb5bd" : "#d0cdda")};
  background: transparent;
  text-align: left;
  font: inherit;
  font-size: 11px;
  cursor: pointer;

  &:hover {
    color: #ffffff;
    background: #ffffff0f;
  }

  &:focus-visible {
    outline: 2px solid #bca2ff;
    outline-offset: 1px;
  }
`;

const pageTitles = {
  "/": "Explore posts",
  "/post": "Create an image",
  "/content": "Content Management",
  "/profile": "My Profile",
  "/users": "User Management",
};

const getInitials = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase() || "U";

const WorkspaceTopbar = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [menuOpen]);

  return (
    <Header>
      <PageHeading>
        <span>VisionCraft Studio</span>
        <h1>{pageTitles[location.pathname] || "Workspace"}</h1>
      </PageHeading>
      <AccountArea ref={accountRef}>
        <AccountButton
          type="button"
          aria-label={`Account menu for ${user.name}`}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls="editor-account-menu"
          title="Account menu"
          $open={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Avatar aria-hidden="true">{getInitials(user.name)}</Avatar>
          <AccountName>{user.name}</AccountName>
          <KeyboardArrowDownRounded
            fontSize="small"
            aria-hidden="true"
            style={{ color: "#aaa6b8" }}
          />
        </AccountButton>
        {menuOpen && (
          <Dropdown id="editor-account-menu" role="menu" aria-label="Account">
            <UserSummary>
              <Avatar aria-hidden="true">{getInitials(user.name)}</Avatar>
              <SummaryText>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </SummaryText>
            </UserSummary>
            <MenuItem
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                navigate("/profile");
              }}
            >
              <AccountCircleRounded fontSize="small" />
              My Profile
            </MenuItem>
            <MenuItem
              type="button"
              role="menuitem"
              $danger
              onClick={() => {
                setMenuOpen(false);
                signOut();
              }}
            >
              <LogoutRounded fontSize="small" />
              Sign out
            </MenuItem>
          </Dropdown>
        )}
      </AccountArea>
    </Header>
  );
};

export default WorkspaceTopbar;
