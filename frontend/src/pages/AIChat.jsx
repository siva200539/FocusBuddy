// pages/AIChat.jsx — AI productivity assistant chat

import React, { useState, useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import api from "../utils/api";

const STARTERS = [
  "How can I improve my focus?",
  "Help me plan my day",
  "I keep breaking my habits. What should I do?",
  "What's the best way to tackle a big project?",
  "How do I build a morning routine?",
];

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex",
      gap: "10px",
      flexDirection: isUser ? "row-reverse" : "row",
      animation: "slideIn 0.2s ease",
      alignItems: "flex-start",
    }}>
      {/* Avatar */}
      <div style={{
        width: "32px",
        height: "32px",
        borderRadius: "10px",
        background: isUser ? "var(--cyan-dim)" : "var(--violet-dim)",
        border: `1px solid ${isUser ? "rgba(0,229,255,0.2)" : "rgba(124,58,237,0.25)"}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        flexShrink: 0,
      }}>
        {isUser ? "👤" : "✦"}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: "75%",
        padding: "12px 16px",
        borderRadius: isUser ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
        background: isUser ? "var(--cyan-dim)" : "var(--bg-2)",
        border: `1px solid ${isUser ? "rgba(0,229,255,0.2)" : "var(--border)"}`,
        fontSize: "14px",
        lineHeight: 1.6,
        color: "var(--text-primary)",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
      }}>
        {msg.content}
        <div style={{
          fontSize: "10px",
          color: "var(--text-tertiary)",
          marginTop: "6px",
          textAlign: isUser ? "right" : "left",
        }}>
          {msg.time}
        </div>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
      <div style={{
        width: "32px", height: "32px", borderRadius: "10px",
        background: "var(--violet-dim)", border: "1px solid rgba(124,58,237,0.25)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px",
      }}>✦</div>
      <div style={{
        padding: "14px 18px",
        background: "var(--bg-2)",
        border: "1px solid var(--border)",
        borderRadius: "4px 16px 16px 16px",
        display: "flex",
        gap: "5px",
        alignItems: "center",
      }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            width: "7px", height: "7px", borderRadius: "50%",
            background: "var(--text-tertiary)",
            animation: "pulse 1.2s ease infinite",
            animationDelay: `${i * 0.2}s`,
          }} />
        ))}
      </div>
    </div>
  );
}

export default function AIChat() {
  const { user } = useApp();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Hey ${user?.name?.split(" ")[0] || "there"}! 👋 I'm your FocusBuddy AI coach.\n\nI'm here to help you stay productive, build better habits, and crush your goals. What's on your mind today?`,
      time: now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const send = async (text) => {
    const content = (text || input).trim();
    if (!content || thinking) return;

    const userMsg = { role: "user", content, time: now() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);

    try {
      const history = [...messages, userMsg].map(({ role, content }) => ({ role, content }));
      const { data } = await api.post("/ai/chat", { messages: history });
      setMessages((m) => [...m, { role: "assistant", content: data.reply, time: now() }]);
    } catch {
      toast.error("AI is temporarily unavailable");
      setMessages((m) => [...m, {
        role: "assistant",
        content: "Sorry, I'm having trouble connecting right now. Try again in a moment!",
        time: now(),
      }]);
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: "assistant",
      content: `Chat cleared! Let's start fresh. What can I help you with, ${user?.name?.split(" ")[0] || ""}?`,
      time: now(),
    }]);
  };

  return (
    <>
      <Helmet>
        <title>AI Assistant — FocusBuddy</title>
        <meta name="description" content="Chat with your AI productivity coach for personalized advice." />
      </Helmet>

      <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 80px)", maxHeight: "800px" }}>
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: "20px", flexShrink: 0,
        }}>
          <div>
            <h1 className="page-title">✦ AI Assistant</h1>
            <p className="page-subtitle">Your personal productivity coach — ask me anything.</p>
          </div>
          <button onClick={clearChat} className="btn btn-secondary btn-sm">
            Clear Chat
          </button>
        </div>

        {/* Chat window */}
        <div style={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          background: "var(--bg-1)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          minHeight: 0,
        }}>
          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
            {messages.map((msg, i) => <Message key={i} msg={msg} />)}
            {thinking && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Starters (only when fresh) */}
          {messages.length === 1 && (
            <div style={{ padding: "0 20px 12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {STARTERS.map((s) => (
                <button key={s} onClick={() => send(s)}
                  style={{
                    padding: "6px 12px",
                    background: "var(--bg-2)",
                    border: "1px solid var(--border-bright)",
                    borderRadius: "100px",
                    cursor: "pointer",
                    fontSize: "12px",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-body)",
                    transition: "all 0.15s",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--cyan)"; e.currentTarget.style.color = "var(--cyan)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-bright)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Divider */}
          <div style={{ height: "1px", background: "var(--border)", flexShrink: 0 }} />

          {/* Input area */}
          <div style={{
            padding: "16px 20px",
            display: "flex",
            gap: "10px",
            alignItems: "flex-end",
            flexShrink: 0,
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me anything about productivity, habits, focus…"
              rows={1}
              style={{
                flex: 1,
                background: "var(--bg-2)",
                border: "1px solid var(--border-bright)",
                borderRadius: "var(--radius-md)",
                padding: "12px 16px",
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                fontSize: "14px",
                outline: "none",
                resize: "none",
                lineHeight: 1.5,
                maxHeight: "120px",
                overflowY: "auto",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => e.target.style.borderColor = "var(--cyan)"}
              onBlur={(e) => e.target.style.borderColor = "var(--border-bright)"}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              onClick={() => send()}
              disabled={!input.trim() || thinking}
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "var(--radius-md)",
                background: input.trim() && !thinking ? "var(--cyan)" : "var(--bg-2)",
                border: `1px solid ${input.trim() && !thinking ? "var(--cyan)" : "var(--border)"}`,
                color: input.trim() && !thinking ? "#050511" : "var(--text-tertiary)",
                cursor: input.trim() && !thinking ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                transition: "all 0.2s",
                flexShrink: 0,
              }}
              title="Send (Enter)"
            >
              {thinking ? <span className="spinner" style={{ width: "16px", height: "16px" }} /> : "↑"}
            </button>
          </div>
        </div>

        {/* Disclaimer */}
        <div style={{
          textAlign: "center",
          fontSize: "11px",
          color: "var(--text-tertiary)",
          marginTop: "10px",
          flexShrink: 0,
        }}>
          AI coach powered by FocusBuddy • Add your OpenAI key for advanced responses
        </div>
      </div>
    </>
  );
}

function now() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
