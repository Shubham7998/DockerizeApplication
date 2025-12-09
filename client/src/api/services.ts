import axiosInstance from "./axiosInterceptor";

// Example API service for Weather Forecast endpoints
export const weatherAPI = {
  // Get all weather forecasts
  getForecasts: async () => {
    return axiosInstance.get("/weatherforecast");
  },

  // Get weather forecast by id
  getForecastById: async (id: number) => {
    return axiosInstance.get(`/weatherforecast/${id}`);
  },

  // Create new forecast
  createForecast: async (data: any) => {
    return axiosInstance.post("/weatherforecast", data);
  },

  // Update forecast
  updateForecast: async (id: number, data: any) => {
    return axiosInstance.put(`/weatherforecast/${id}`, data);
  },

  // Delete forecast
  deleteForecast: async (id: number) => {
    return axiosInstance.delete(`/weatherforecast/${id}`);
  },
};

// Example: You can create more API service objects for other endpoints
export const authAPI = {
  login: async (credentials: { username: string; password: string }) => {
    return axiosInstance.post("/auth/login", credentials);
  },

  logout: async () => {
    return axiosInstance.post("/auth/logout");
  },
};
