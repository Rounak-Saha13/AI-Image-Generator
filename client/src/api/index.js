import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === "development"
      ? "http://localhost:8080"
      : "https://ai-image-generator-hij4.onrender.com"),
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("visioncraft-token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 403 &&
      error.response?.data?.message === "This account has been blocked"
    ) {
      window.dispatchEvent(new Event("visioncraft:account-blocked"));
    }
    return Promise.reject(error);
  }
);

export const Register = async (data) => await API.post("/api/auth/register", data);
export const Login = async (data) => await API.post("/api/auth/login", data);
export const UpdateProfile = async (data) => await API.patch("/api/auth/me", data);
export const GetPosts = async () => await API.get("/api/post/");
export const GetSharedPost = async (id) => await API.get(`/api/post/${id}`);
export const GetMyPosts = async (status = "all") =>
  await API.get("/api/post/mine", { params: { status } });
export const GetAdminPosts = async (status = "all") =>
  await API.get("/api/admin/posts", { params: { status } });
export const DeleteAdminPost = async (id) =>
  await API.delete(`/api/admin/posts/${id}`);
export const GetEditors = async () => await API.get("/api/admin/users");
export const SetEditorBlocked = async (id, blocked) =>
  await API.patch(`/api/admin/users/${id}/block`, { blocked });
export const CreatePost = async (data) => await API.post("/api/post/", data);
export const PublishPost = async (id) => await API.patch(`/api/post/${id}/publish`);
export const SavePostAsDraft = async (id) => await API.patch(`/api/post/${id}/draft`);
export const GenerateImageFromPrompt = async (data) =>
  await API.post("/api/generateImage/", data);
