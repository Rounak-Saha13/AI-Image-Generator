import styled, { ThemeProvider } from "styled-components";
import { darkTheme } from "./utils/Theme";
import { AuthProvider, useAuth } from "./utils/AuthContext";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import WorkspaceTopbar from "./components/WorkspaceTopbar";
import Home from "./pages/Home";
import CreatePost from "./pages/CreatePost";
import LoginPage from "./pages/Login";
import Landing from "./pages/Landing";
import ContentManagement from "./pages/ContentManagement";
import MyProfile from "./pages/MyProfile";
import UserManagement from "./pages/UserManagement";
import SharedPost from "./pages/SharedPost";

const Container = styled.div`
  width: 100%;
  height: 100dvh;
  display: flex;
  background: ${({ theme }) => theme.bg};
  color: ${({ theme }) => theme.text_primary};
  overflow: hidden;
`;

const Wrapper = styled.div`
  height: 100%;
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

const AppContent = () => {
  const { user } = useAuth();
  const location = useLocation();

  if (location.pathname.startsWith("/share/")) {
    return (
      <Routes>
        <Route path="/share/:id" element={<SharedPost />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<LoginPage key="login" />} />
        <Route
          path="/register"
          element={<LoginPage key="register" initialRegistration />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Container>
      <Navbar />
      <Wrapper>
        <WorkspaceTopbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post" element={<CreatePost />} />
          {user.role === "user" && (
            <>
              <Route path="/content" element={<ContentManagement />} />
              <Route path="/profile" element={<MyProfile />} />
            </>
          )}
          {user.role === "admin" && (
            <>
              <Route path="/users" element={<UserManagement />} />
              <Route path="/content" element={<ContentManagement />} />
              <Route path="/profile" element={<MyProfile />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Wrapper>
    </Container>
  );
};

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
