"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, CirclePlus, Command, LoaderCircle, Sparkles, UserRound, X } from "lucide-react";

type Message = { id: string; role: "user" | "assistant"; content: string };

const welcomeMessage: Message = {
  id: "welcome",
  role: "assistant",
  content: "Hello! I'm Yugs AI. Your personal intelligence system is ready. We can think through ideas, plan projects, explore questions, or build something together. Where would you like to begin?",
};

const suggestions = [
  "Help me plan my week",
  "Explain a technical concept",
  "Help me build a project",
];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(value: string) {
    const content = value.trim();
    if (!content || isLoading) return;

    const userMessage: Message = { id: crypto.randomUUID(), role: "user", content };
    const nextMessages = [...messages, userMessage];
    const assistantId = crypto.randomUUID();

    setMessages([...nextMessages, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages
            .filter((message) => message.id !== "welcome" || message.content !== welcomeMessage.content)
            .map(({ role, content: messageContent }) => ({ role, content: messageContent })),
        }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error || "Something went wrong. Please try again.");
      }

      if (!response.body) throw new Error("The response stream was unavailable.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";

      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        answer += decoder.decode(chunk, { stream: true });
        setMessages((current) =>
          current.map((message) => message.id === assistantId ? { ...message, content: answer } : message),
        );
      }

      answer += decoder.decode();
      setMessages((current) =>
        current.map((message) => message.id === assistantId ? { ...message, content: answer || "I couldn't generate a response. Please try again." } : message),
      );
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Unable to reach Yugs AI.";
      setError(message);
      setMessages((current) => current.filter((item) => item.id !== assistantId));
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function startNewChat() {
    if (isLoading) return;
    setMessages([welcomeMessage]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

  return (
    <main className="chat-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Yugs AI home">
          <span className="brand-mark"><span /></span>
          <span className="brand-name">YUGS <b>AI</b></span>
        </a>
        <button className="new-chat-button" onClick={startNewChat} disabled={isLoading}>
          <CirclePlus size={17} /> New conversation
        </button>
        <div className="sidebar-section-label">YOUR WORKSPACE</div>
        <div className="sidebar-note">
          <Command size={15} />
          <span>Your conversations will appear here. History sync is coming with account setup.</span>
        </div>
        <div className="sidebar-bottom">
          <span className="online-dot" />
          <span>CORE ONLINE</span>
          <span className="sidebar-version">PREVIEW 0.1</span>
        </div>
      </aside>

      <section className="chat-main">
        <header className="chat-topbar">
          <div>
            <div className="topbar-title">Universal Intelligence</div>
            <div className="topbar-subtitle">A thoughtful space to get things done</div>
          </div>
          <div className="model-indicator"><span /> CLAUDE · PRIMARY</div>
        </header>

        <div className="conversation" ref={scrollRef}>
          <div className="conversation-inner">
            <div className="date-divider"><span /> YOUR PERSONAL INTELLIGENCE <span /></div>
            {messages.map((message) => (
              <article className={`message message--${message.role}`} key={message.id}>
                <div className={`message-avatar message-avatar--${message.role}`}>
                  {message.role === "assistant" ? <Bot size={18} /> : <UserRound size={17} />}
                </div>
                <div className="message-content">
                  <div className="message-author">{message.role === "assistant" ? "Yugs AI" : "You"}</div>
                  <div className="message-text">
                    {message.content || (isLoading && message.role === "assistant" ? <span className="thinking"><LoaderCircle size={15} /> Thinking through it…</span> : null)}
                  </div>
                </div>
              </article>
            ))}
            {messages.length === 1 && (
              <div className="suggestion-area">
                <div className="suggestion-heading"><Sparkles size={14} /> A FEW PLACES TO START</div>
                <div className="suggestion-list">
                  {suggestions.map((suggestion) => (
                    <button key={suggestion} onClick={() => void sendMessage(suggestion)} disabled={isLoading}>
                      {suggestion}<ArrowUp size={14} />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {error && <div className="chat-error" role="alert"><X size={15} /> {error}</div>}
          </div>
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Yugs AI…"
              rows={1}
              maxLength={6000}
              aria-label="Message Yugs AI"
              disabled={isLoading}
            />
            <div className="composer-footer">
              <span>SHIFT + ENTER FOR A NEW LINE</span>
              <button className="send-button" type="submit" disabled={!input.trim() || isLoading} aria-label="Send message">
                {isLoading ? <LoaderCircle className="spin" size={18} /> : <ArrowUp size={19} />}
              </button>
            </div>
          </form>
          <p className="composer-disclaimer">Yugs AI can make mistakes. Verify important information before acting on it.</p>
        </div>
      </section>
    </main>
  );
}
