import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";

// Create axios instance with base configuration
const axiosInstance: AxiosInstance = axios.create({
  baseURL: "http://localhost:5028",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Check internet connection
    const internetStatus = localStorage.getItem("internetStatus");
    console.log("Internet Status : ", internetStatus);
    if (internetStatus != null && internetStatus !== "online") {
      return Promise.reject(new Error("No internet connection"));
    }

    // Log the request
    console.log("📤 Request:", {
      method: config.method?.toUpperCase(),
      url: config.url,
      data: config.data,
    });

    // Add authorization token if available
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    console.error("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log("📩 Response:", {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });

    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      // Server responded with error status
      console.error("❌ Response Error:", {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
      });

      // Handle specific status codes
      if (error.response.status === 401) {
        // Unauthorized - clear token and redirect to login
        localStorage.removeItem("authToken");
        window.location.href = "/login";
      } else if (error.response.status === 403) {
        console.error("Access forbidden");
      } else if (error.response.status === 404) {
        console.error("Resource not found");
      } else if (error.response.status === 500) {
        console.error("Server error");
      }
    } else if (error.request) {
      // Request made but no response
      console.error("❌ No Response:", error.request);
    } else {
      // Error in request setup
      console.error("❌ Error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
