import React, { useEffect, useRef, useState } from "react";
import { aiService } from "../services/aiService";

const CHAT_STORAGE_KEY = "ai-crud-chat-history";

const SUGGESTED_PROMPTS = [
  "How many records are stored right now?",
  "Summarize all available records.",
  "Find records related to backend or AI.",
];

export default function AIAssistant({
  records,
  initialFocusRecordId,
  onClearInitialFocus,
  onToast,
}) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (initialFocusRecordId) {
      setSelectedRecordId(String(initialFocusRecordId));
      setInput(`Explain the details stored in record #${initialFocusRecordId}.`);
      onClearInitialFocus();
    }
  }, [initialFocusRecordId, onClearInitialFocus]);

  useEffect(() => {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || sending) return;

    setErrorMsg("");
    const userMsg = { role: "user", content: trimmed, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await aiService.ask({
        question: trimmed,
        recordId: selectedRecordId ? Number(selectedRecordId) : null,
        history: historyPayload,
      });

      const aiMsg = {
        role: "assistant",
        content: res.answer,
        model: res.model,
        sources: res.sources || [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const message = err.userMessage || "Failed to get response from local AI.";
      setErrorMsg(message);
      setMessages((prev) => prev.slice(0, -1));
      setInput(trimmed);
      onToast(message, "danger");
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMsg("");
    localStorage.removeItem(CHAT_STORAGE_KEY);
  };

  return (
    <div className="surface-card p-3 d-flex flex-column gap-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 border-bottom">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <label className="small text-body-secondary mb-0">Focus Record:</label>
          <select
            className="form-select form-select-sm"
            style={{ maxWidth: 280 }}
            value={selectedRecordId}
            onChange={(e) => setSelectedRecordId(e.target.value)}
          >
            <option value="">All Records (Auto Context)</option>
            {records.map((rec) => (
              <option key={rec.id} value={rec.id}>
                #{rec.id} — {rec.title}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={handleClearChat}
          disabled={!messages.length || sending}
        >
          <i className="bi bi-trash me-1" />
          Clear History
        </button>
      </div>

      {errorMsg && (
        <div className="alert alert-danger py-2 mb-0 d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="chat-scroll-area border rounded">
        {messages.length === 0 ? (
          <div className="text-center py-5">
            <i className="bi bi-cpu fs-1 text-primary d-block mb-2" />
            <h6 className="fw-semibold">Ask your Local Ollama Assistant</h6>
            <p className="text-body-secondary small mb-3">
              Questions are answered using live records from your database.
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => sendQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {messages.map((msg, idx) => (
              <div key={idx} className="d-flex flex-column">
                <div
                  className={`chat-bubble ${
                    msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"
                  }`}
                >
                  <div>{msg.content}</div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-top d-flex flex-wrap gap-1 align-items-center">
                      <small className="text-body-secondary me-1">Sources:</small>
                      {msg.sources.map((src) => (
                        <span key={src.id} className="badge text-bg-secondary">
                          #{src.id} {src.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <small
                  className={`text-body-secondary mt-1 ${
                    msg.role === "user" ? "text-end" : "text-start"
                  }`}
                >
                  {msg.role === "user" ? "You" : `Ollama (${msg.model || "local"})`}
                </small>
              </div>
            ))}
            {sending && (
              <div className="chat-bubble chat-bubble-ai">
                <span className="spinner-border spinner-border-sm me-2" />
                Thinking with local Ollama model...
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="d-flex gap-2">
        <input
          type="text"
          className="form-control"
          placeholder="Ask about stored records, summaries, keywords, or general questions..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
        />
        <button type="submit" className="btn btn-primary px-4" disabled={sending || !input.trim()}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </div>
  );
}
