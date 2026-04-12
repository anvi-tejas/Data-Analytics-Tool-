import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const signup = (username, password) =>
  API.post("/auth/signup", { username, password });

export const login = (username, password) =>
  API.post("/auth/login", { username, password });

export const getMe = () => API.get("/auth/me");

export default API;
