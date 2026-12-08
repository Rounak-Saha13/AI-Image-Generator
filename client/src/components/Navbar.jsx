import React from "react";
import styled from "styled-components";
import Button from "./buttons/button";
import { useLocation, useNavigate } from "react-router";
import {
  AccountCircleRounded,
  AddRounded,
  GroupsRounded,
  HomeRounded,
  PhotoLibraryRounded,
  WebRounded,
} from "@mui/icons-material";
import { useAuth } from "../utils/AuthContext";

const TopBar = styled.header`
  position: relative;
  z-index: 20;
  flex: 0 0 auto;
  background: ${({ theme }) => theme.navbar};
  color: ${({ theme }) => theme.menu_primary_text};
  font-weight: bold;
  font-size: 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 28px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.15);

  @media only screen and (max-width: 600px) {
    padding: 10px 12px;
  }
`;

const Sidebar = styled.aside`
  z-index: 20;
  display: flex;
  flex: 0 0 256px;
  flex-direction: column;
  width: 256px;
  height: 100dvh;
  padding: 25px 15px 16px;
  border-right: 1px solid #ffffff12;
  color: ${({ theme }) => theme.menu_primary_text};
  background:
    radial-gradient(ellipse at 0 0, #7958d31b, transparent 52%),
    linear-gradient(180deg, #1d1b29 0%, #191a23 100%);

  @media (max-width: 760px) {
    flex-basis: 76px;
    width: 76px;
    align-items: center;
    padding: 20px 9px 13px;
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
`;

const BrandIcon = styled.span`
  display: grid;
  flex: 0 0 36px;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  color: white;
  background: linear-gradient(135deg, #7350df, #a16ae9);
  font-size: 18px;
`;

const BrandName = styled.span`
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.5px;

  @media (max-width: 760px) {
    display: none;
  }
`;

const WorkspaceLabel = styled.div`
  margin: 37px 9px 12px;
  color: #858496;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 1.3px;
  text-transform: uppercase;

  @media (max-width: 760px) {
    width: 100%;
    margin: 31px 0 11px;
    text-align: center;
    font-size: 7px;
    letter-spacing: 0;
  }
`;

const Navigation = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
`;

const NavItem = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid ${({ $active }) => ($active ? "#a88bf13d" : "transparent")};
  border-radius: 11px;
  color: ${({ $active }) => ($active ? "#eee6ff" : "#b7b6c4")};
  background: ${({ $active }) =>
    $active ? "linear-gradient(100deg, #8b67df30, #8b67df12)" : "transparent"};
  text-align: left;
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.18s ease, background 0.18s ease, border-color 0.18s ease;

  svg {
    flex: 0 0 auto;
    color: ${({ $active }) => ($active ? "#c4aaff" : "#9896a8")};
  }

  &:hover {
    color: #f3edff;
    border-color: #ffffff10;
    background: #ffffff0b;
  }

  @media (max-width: 760px) {
    justify-content: center;
    width: 56px;
    min-height: 48px;
    padding: 0;
  }
`;

const NavLabel = styled.span`
  @media (max-width: 760px) {
    display: none;
  }
`;

const CreateButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  width: 100%;
  min-height: 43px;
  margin-top: 20px;
  padding: 0 12px;
  border: 0;
  border-radius: 11px;
  color: white;
  background: linear-gradient(110deg, #7350df, #a16ae9);
  box-shadow: 0 8px 20px #7350df35;
  font: inherit;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: filter 0.18s ease, transform 0.18s ease;

  &:hover {
    filter: brightness(1.1);
    transform: translateY(-1px);
  }

  @media (max-width: 760px) {
    width: 48px;
    height: 48px;
    min-height: 48px;
    padding: 0;
  }
`;

const CreateLabel = styled.span`
  @media (max-width: 760px) {
    display: none;
  }
`;

const Logout = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px;
  border: 1px solid #ffffff16;
  border-radius: 8px;
  color: #b9b6c5;
  background: transparent;
  font: inherit;
  font-size: 10px;
  cursor: pointer;

  &:hover {
    color: #f1eaff;
    background: #ffffff0c;
  }
`;

const Account = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  font-size: 11px;
  font-weight: 500;
  color: ${({ theme }) => theme.menu_secondary_text};

  @media (max-width: 600px) {
    gap: 6px;
    font-size: 0;
  }
`;

const RoleBadge = styled.span`
  padding: 5px 8px;
  border-radius: 7px;
  color: ${({ $admin }) => ($admin ? "#d9c6ff" : "#a8ccff")};
  background: ${({ $admin }) => ($admin ? "#7756a644" : "#3e78bd33")};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.8px;
`;

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();

  const goTo = (path) => navigate(path);
  const isEditor = user.role === "user";
  const isAdmin = user.role === "admin";
  const isContentPage = location.pathname === "/content";
  const isProfilePage = location.pathname === "/profile";
  const isUserManagementPage = location.pathname === "/users";

  if (isEditor || isAdmin) {
    const navigationItems = isAdmin
      ? [
          {
            path: "/users",
            label: "User Management",
            active: isUserManagementPage,
            icon: <GroupsRounded fontSize="small" />,
          },
          {
            path: "/content",
            label: "Content Management",
            active: isContentPage,
            icon: <PhotoLibraryRounded fontSize="small" />,
          },
          {
            path: "/profile",
            label: "My Profile",
            active: isProfilePage,
            icon: <AccountCircleRounded fontSize="small" />,
          },
          {
            path: "/",
            label: "Explore posts",
            active: location.pathname === "/",
            icon: <HomeRounded fontSize="small" />,
          },
        ]
      : [
          {
            path: "/content",
            label: "Content Management",
            active: isContentPage,
            icon: <PhotoLibraryRounded fontSize="small" />,
          },
          {
            path: "/profile",
            label: "My Profile",
            active: isProfilePage,
            icon: <AccountCircleRounded fontSize="small" />,
          },
          {
            path: "/",
            label: "Explore posts",
            active: location.pathname === "/",
            icon: <HomeRounded fontSize="small" />,
          },
        ];

    return (
      <Sidebar aria-label={isAdmin ? "Admin sidebar" : "Editor sidebar"}>
        <Brand title="VisionCraft AI">
          <BrandIcon aria-hidden="true">✦</BrandIcon>
          <BrandName>VisionCraft AI</BrandName>
        </Brand>

        <WorkspaceLabel>Workspace</WorkspaceLabel>
        <Navigation aria-label={isAdmin ? "Admin workspace" : "Editor workspace"}>
          {navigationItems.map((item) => (
            <NavItem
              key={item.path}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={item.active ? "page" : undefined}
              $active={item.active}
              onClick={() => goTo(item.path)}
            >
              {item.icon}
              <NavLabel>{item.label}</NavLabel>
            </NavItem>
          ))}
        </Navigation>

        <CreateButton
          type="button"
          title="Create new post"
          aria-label="Create new post"
          onClick={() => goTo("/post")}
        >
          <AddRounded fontSize="small" />
          <CreateLabel>Create new post</CreateLabel>
        </CreateButton>
      </Sidebar>
    );
  }

  return (
    <TopBar>
      <Brand>
        <BrandIcon>✦</BrandIcon>
        VisionCraft AI
      </Brand>
      {["/post", "/content", "/profile"].includes(location.pathname) ? (
        <Button
          text="Explore Posts"
          leftIcon={<WebRounded style={{ fontSize: "18px" }} />}
          onClick={() => goTo("/")}
          type="secondary"
        />
      ) : (
        <Button
          text="Create new post"
          leftIcon={<AddRounded style={{ fontSize: "18px" }} />}
          onClick={() => goTo("/post")}
        />
      )}
      <Account>
        <span>{user.name}</span>
        <RoleBadge $admin={user.role === "admin"}>
          {user.role === "admin" ? "ADMIN" : "EDITOR"}
        </RoleBadge>
        <Logout type="button" onClick={signOut}>
          Sign out
        </Logout>
      </Account>
    </TopBar>
  );
};

export default Navbar;
