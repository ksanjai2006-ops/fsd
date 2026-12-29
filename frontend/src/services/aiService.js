import api from "./api";

export const aiService = {
  async ask({ question, recordId = null, history = [] }) {
    const payload = {
      question,
      record_id: recordId || null,
      history,
    };
    const { data } = await api.post("/api/ai/ask", payload);
    return data;
  },
};
