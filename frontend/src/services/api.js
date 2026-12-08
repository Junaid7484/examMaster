import axios from "axios";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the login token and handle FormData requests.
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("examMasterToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // PDF and other file uploads must use multipart/form-data.
    // Let the browser/Axios generate the correct multipart boundary.
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
        delete config.headers["content-type"];
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
