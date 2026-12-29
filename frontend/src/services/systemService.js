import api from "./api";

export const systemService = {
  async getHealth() {
    const { data } = await api.get("/api/health");
    return data;
  },

  async getStatus() {
    const { data } = await api.get("/api/status");
    return data;
  },
};
