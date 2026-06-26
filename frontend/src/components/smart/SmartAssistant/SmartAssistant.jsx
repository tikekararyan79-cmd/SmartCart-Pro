import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import assistantApi from "../../../api/assistantApi.js";
import styles from "./SmartAssistant.module.css";

const DEFAULT_WELCOME =
  "Hi! I'm SmartCart Assistant. I can help with products, orders, delivery, coupons, returns, and support.";

function SmartAssistant() {
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState(DEFAULT_WELCOME);
  const [quickReplies, setQuickReplies] = useState([]);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    assistantApi
      .getQuickReplies()
      .then((res) => {
        const data = res.data.data || {};
        setWelcomeMessage(data.welcome_message || DEFAULT_WELCOME);
        setQuickReplies(data.quick_replies || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", text: welcomeMessage }]);
    }
  }, [open, welcomeMessage, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
      setInput("");
      setLoading(true);

      try {
        const res = await assistantApi.sendMessage(trimmed);
        const data = res.data.data || {};
        const nextMessages = [{ role: "assistant", text: data.reply || data.message }];

        if (data.products?.length) {
          nextMessages[0].products = data.products;
        }
        if (data.action?.path) {
          nextMessages[0].action = data.action;
        }

        setMessages((prev) => [...prev, ...nextMessages]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: err.response?.data?.message || "Sorry, something went wrong. Please try again.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading]
  );

  const handleClearChat = () => {
    setMessages([{ role: "assistant", text: welcomeMessage }]);
  };

  const handleQuickReply = (reply) => {
    sendMessage(reply.label);
  };

  const panelClass = [
    styles.panel,
    minimized ? styles.panelMinimized : "",
    maximized ? styles.panelMaximized : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!open) {
    return (
      <button
        type="button"
        className={styles.fab}
        onClick={() => setOpen(true)}
        aria-label="Open SmartCart Assistant"
      >
        💬
      </button>
    );
  }

  return (
    <div className={panelClass} aria-live="polite">
      <header className={styles.header}>
        <div>
          <strong>SmartCart Assistant</strong>
          <small>Rule-based help — no paid AI</small>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            aria-label={minimized ? "Restore assistant" : "Minimize assistant"}
          >
            {minimized ? "▢" : "—"}
          </button>
          <button
            type="button"
            onClick={() => setMaximized((v) => !v)}
            aria-label={maximized ? "Restore size" : "Maximize assistant"}
          >
            {maximized ? "🗗" : "⛶"}
          </button>
          <button type="button" onClick={handleClearChat} aria-label="Clear chat">
            🧹
          </button>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant">
            ✕
          </button>
        </div>
      </header>

      {!minimized && (
        <>
          <div className={styles.messages}>
            {messages.map((msg, index) => (
              <div
                key={`${msg.role}-${index}`}
                className={msg.role === "user" ? styles.userMsg : styles.botMsg}
              >
                <p>{msg.text}</p>
                {msg.products?.length > 0 && (
                  <ul className={styles.productList}>
                    {msg.products.map((product) => (
                      <li key={product.id}>
                        <Link to={`/products/${product.slug}`}>{product.name}</Link>
                      </li>
                    ))}
                  </ul>
                )}
                {msg.action?.path && (
                  <button
                    type="button"
                    className={styles.actionBtn}
                    onClick={() => navigate(msg.action.path)}
                  >
                    {msg.action.label}
                  </button>
                )}
              </div>
            ))}
            {loading && <div className={styles.botMsg}>Thinking...</div>}
            <div ref={messagesEndRef} />
          </div>

          {quickReplies.length > 0 && (
            <div className={styles.quickReplies}>
              {quickReplies.map((reply) => (
                <button
                  key={reply.id}
                  type="button"
                  onClick={() => handleQuickReply(reply)}
                  disabled={loading}
                >
                  {reply.label}
                </button>
              ))}
            </div>
          )}

          <form
            className={styles.inputRow}
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, orders, delivery..."
              aria-label="Assistant message"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default SmartAssistant;
