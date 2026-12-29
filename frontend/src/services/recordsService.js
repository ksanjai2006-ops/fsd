import api from "./api";

export const recordsService = {
  async list(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== "" && value != null)
    );
    const { data } = await api.get("/api/records", { params: cleanParams });
    return data;
  },

  async getById(id) {
    const { data } = await api.get(`/api/records/${id}`);
    return data;
  },

  async create(payload) {
    const { data } = await api.post("/api/records", payload);
    return data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/api/records/${id}`, payload);
    return data;
  },

  async remove(id) {
    await api.delete(`/api/records/${id}`);
    return { deleted: true, id };
  },
};
