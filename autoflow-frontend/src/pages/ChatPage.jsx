import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Upload, X, FileSpreadsheet, Link2, Sparkles, RotateCcw, Pencil, History, Plus, Mic, MicOff, Volume2, VolumeX, Table, MessageSquare } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import DryRunPreview from "../components/DryRunPreview";
import FileDropzone from "../components/FileDropzone";
import PageTransition from "../components/PageTransition";
import { useToast } from "../components/ToastProvider";
import { apiClient, getStoredToken } from "../api/client";

const SUGGESTIONS = [
  "Remind overdue customers every morning via Telegram",
  "Alert me when inventory drops below 10 units",
  "Send a weekly sales report every Friday at 6 PM",
];

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm AutoFlow, your automation assistant. Tell me what you'd like to automate and I'll set it up for you.\n\nI can help with:\n• 📬 **Overdue Reminders** via Telegram or Email\n• 📦 **Low Stock Alerts** via Email\n• 📊 **Weekly PDF Reports** via Email\n\nWhat would you like to automate today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [file, setFile] = useState(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [sourceMode, setSourceMode] = useState("file");
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState("");
  const [readyRecipe, setReadyRecipe] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // ChatGPT Features
  const [isListening, setIsListening] = useState(false);
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();
  const { pushToast } = useToast();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    fetchHistory();
    setupSpeechRecognition();
  }, []);

  function setupSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }

  function toggleListening() {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        pushToast({ title: "Not Supported", message: "Speech recognition is not supported in this browser.", tone: "error" });
        return;
      }
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  }

  function speak(text) {
    if (!isTtsEnabled) return;
    window.speechSynthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  }

  async function fetchHistory() {
    try {
      const { data } = await apiClient.get("/api/chat/history");
      setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  }

  async function loadConversation(id) {
    setIsLoading(true);
    setShowHistory(false);
    try {
      const { data } = await apiClient.get(`/api/chat/${id}`);
      setConversationId(data.id);
      // Filter out system messages
      const filteredMessages = data.messages.filter(m => m.role !== "system");
      setMessages(filteredMessages);
      setReadyRecipe(null);
    } catch (err) {
      pushToast({ title: "Failed to load chat", message: "Could not retrieve conversation history.", tone: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  function startNewChat() {
    setConversationId(null);
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: "Hi! I'm AutoFlow, your automation assistant. What would you like to automate today?",
      },
    ]);
    setReadyRecipe(null);
    setShowHistory(false);
  }

  async function handleSend(overrideText) {
    const text = overrideText || input.trim();
    if (!text && !file) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      file: file ? file.name : null,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setReadyRecipe(null);

    try {
      const formData = new FormData();
      formData.append("message", text);
      if (conversationId) {
        formData.append("conversation_id", conversationId);
      }
      if (file) {
        formData.append("file", file);
        setFile(null);
        setShowFileUpload(false);
      }
      if (sourceMode === "sheets" && googleSheetsUrl) {
        formData.append("google_sheets_url", googleSheetsUrl);
        setGoogleSheetsUrl("");
      }
      if (recipientEmail) {
        formData.append("recipient_email", recipientEmail);
      }

      // Start streaming request
      const token = getStoredToken();
      const baseUrl = apiClient.defaults.baseURL || "http://127.0.0.1:8000";
      
      const response = await fetch(`${baseUrl}/api/chat/stream`, {
        method: "POST",
        body: formData,
        headers: {
          "Authorization": token ? `Bearer ${token}` : ""
        }
      });

      if (!response.ok) throw new Error("Stream failed");

      const assistantMsgId = `assistant-${Date.now()}`;
      setMessages((prev) => [...prev, { id: assistantMsgId, role: "assistant", content: "Thinking..." }]);
      setIsStreaming(true);


      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6);
            if (dataStr === "[DONE]") break;
            try {
              const data = JSON.parse(dataStr);
              if (data.conversation_id) setConversationId(data.conversation_id);
              if (data.chunk) {
                fullContent += data.chunk;
                setMessages((prev) => {
                  const newMsgs = [...prev];
                  const idx = newMsgs.findIndex(m => m.id === assistantMsgId);
                  if (idx !== -1) {
                    newMsgs[idx].content = fullContent;
                  }
                  return newMsgs;
                });
              }

              if (data.status === "analyzed" && data.metadata) {
                setMessages((prev) => {
                  const newMsgs = [...prev];
                  const idx = newMsgs.findIndex(m => m.id === assistantMsgId);
                  if (idx !== -1) newMsgs[idx].metadata = data.metadata;
                  return newMsgs;
                });
              }
              if (data.status === "ready" && data.recipe) {
                const recipeWithSource = { ...data.recipe };
                if (!recipeWithSource.sheet_path && (file || googleSheetsUrl)) {
                  recipeWithSource.sheet_path = file ? file.name : googleSheetsUrl;
                }
                setReadyRecipe(recipeWithSource);
              }
            } catch (e) {}
          }
        }
      }

      setIsStreaming(false);
      if (isTtsEnabled) speak(fullContent);
      fetchHistory(); 
    } catch (err) {
      const errorMsg = {
        id: `error-${Date.now()}`,
        role: "assistant",
        content: "I'm having trouble right now. Please try again.",
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleUndo() {
    if (!conversationId || isLoading) return;
    setIsLoading(true);
    try {
      const { data } = await apiClient.post(`/api/chat/${conversationId}/undo`);
      const chatRes = await apiClient.get(`/api/chat/${conversationId}`);
      setMessages(chatRes.data.messages);
      setReadyRecipe(null);
    } catch (err) {
      pushToast({ title: "Undo failed", message: "Could not undo the last message.", tone: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEdit(message) {
    if (isLoading) return;
    setInput(message.content);
    await handleUndo();
    inputRef.current?.focus();
  }

  async function handleDeploy() {
    if (!readyRecipe || !conversationId) return;
    setIsDeploying(true);

    try {
      const formData = new FormData();
      formData.append("conversation_id", conversationId);
      formData.append("recipe_json", JSON.stringify(readyRecipe));

      const { data } = await apiClient.post("/api/chat/deploy", formData);

      const deployMsg = {
        id: `deploy-${Date.now()}`,
        role: "assistant",
        content: data.message,
        status: "deployed",
      };
      setMessages((prev) => [...prev, deployMsg]);
      setReadyRecipe(null);

      pushToast({
        title: "Automation deployed!",
        message: `${data.automation?.name || "Automation"} is now live.`,
        tone: "success",
      });

      if (data.automation?.id) {
        setTimeout(() => navigate(`/automation/${data.automation.id}`), 2000);
      }
    } catch (err) {
      const detail = err.response?.data?.detail || "Deployment failed. Please try again.";
      pushToast({ title: "Deployment failed", message: detail, tone: "error" });
    } finally {
      setIsDeploying(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <PageTransition>
      <div className={`chat-page-container ${showHistory ? "sidebar-open" : ""}`}>
        {/* History Sidebar */}
        <aside className="chat-history-sidebar">
          <div className="sidebar-header">
            <h3>Recent Chats</h3>
            <button className="new-chat-btn" onClick={startNewChat}>
              <Plus size={16} />
              New Chat
            </button>
          </div>
          <div className="history-list">
            {history.length === 0 ? (
              <p className="empty-label">No recent chats</p>
            ) : (
              history.map((item) => (
                <button
                  key={item.id}
                  className={`history-item ${conversationId === item.id ? "active" : ""}`}
                  onClick={() => loadConversation(item.id)}
                >
                  <MessageSquare size={14} />
                  <div className="history-copy">
                    <div className="history-preview">{item.preview || "New Conversation"}</div>
                    <div className="history-date">
                      {new Date(item.updated_at).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <div className="chat-page">
          <div className="chat-header">
            <div className="chat-header-left">
              <button className="history-toggle" onClick={() => setShowHistory(!showHistory)}>
                <History size={20} />
              </button>
              <div className="chat-avatar">
                <Bot size={20} />
              </div>
              <div>
                <h2>AutoFlow Assistant</h2>
                <span className="chat-status-indicator">
                  <span className="status-dot online" />
                  Online
                </span>
              </div>
            </div>
            <div className="pill success">
              <Sparkles size={14} />
              AI-Powered
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((msg, index) => (
              <MessageBubble 
                key={msg.id || index} 
                message={msg} 
                onEdit={msg.role === "user" ? () => handleEdit(msg) : null}
                isLastUserMessage={msg.role === "user" && index === messages.findLastIndex(m => m.role === "user")}
              />
            ))}

            {isLoading && !isStreaming && <TypingIndicator />}

            {readyRecipe && (
              <motion.div
                className="chat-recipe-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <DryRunPreview
                  recipe={readyRecipe}
                  onDeploy={handleDeploy}
                  isDeploying={isDeploying}
                />
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && (
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => handleSend(s)}
                  disabled={isLoading}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {showFileUpload && (
            <motion.div
              className="chat-upload-zone"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="chat-upload-header">
                <span>Attach data source</span>
                <button
                  className="ghost-button compact"
                  onClick={() => {
                    setShowFileUpload(false);
                    setFile(null);
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="switch-row compact">
                <button
                  type="button"
                  className={`toggle-chip ${sourceMode === "file" ? "active" : ""}`}
                  onClick={() => setSourceMode("file")}
                >
                  <FileSpreadsheet size={14} />
                  CSV
                </button>
                <button
                  type="button"
                  className={`toggle-chip ${sourceMode === "sheets" ? "active" : ""}`}
                  onClick={() => setSourceMode("sheets")}
                >
                  <Link2 size={14} />
                  Google Sheets
                </button>
              </div>

              {sourceMode === "file" ? (
                <FileDropzone file={file} onFileChange={setFile} />
              ) : (
                <input
                  type="url"
                  className="chat-sheets-input"
                  value={googleSheetsUrl}
                  onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                />
              )}
            </motion.div>
          )}

          <div className="chat-input-bar">
            <button
              className="chat-attach-btn"
              onClick={() => setShowFileUpload(!showFileUpload)}
              title="Attach CSV or Google Sheet"
              disabled={isLoading}
            >
              <Upload size={18} />
            </button>

            {conversationId && messages.length > 1 && (
              <button
                className="chat-undo-btn"
                onClick={handleUndo}
                title="Undo last message"
                disabled={isLoading}
              >
                <RotateCcw size={18} />
              </button>
            )}

            <div className="chat-input-wrapper">
              <textarea
                ref={inputRef}
                className="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? "Listening..." : "Describe your automation..."}
                rows={1}
                disabled={isLoading}
              />
              {file && (
                <div className="chat-file-badge">
                  <FileSpreadsheet size={12} />
                  {file.name}
                  <button onClick={() => setFile(null)}>
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
            
            <button
              className={`chat-mic-btn ${isListening ? "listening" : ""}`}
              onClick={toggleListening}
              disabled={isLoading}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <button
              className="chat-send-btn"
              onClick={() => handleSend()}
              disabled={isLoading || (!input.trim() && !file)}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}

function MessageBubble({ message, onEdit, isLastUserMessage }) {
  const isUser = message.role === "user";

  return (
    <motion.div
      className={`chat-bubble ${isUser ? "user" : "assistant"} ${message.isError ? "error" : ""} ${message.status === "deployed" ? "deployed" : ""}`}
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      {!isUser && (
        <div className="bubble-avatar">
          <Bot size={16} />
        </div>
      )}
      <div className="bubble-content">
        <div className="bubble-header">
          {message.file && (
            <div className="bubble-file-badge">
              <FileSpreadsheet size={12} />
              {message.file}
            </div>
          )}
          {isUser && onEdit && isLastUserMessage && (
            <button className="bubble-edit-btn" onClick={onEdit} title="Edit and resend">
              <Pencil size={12} />
            </button>
          )}
        </div>
        <div className="bubble-text">
          {message.content.split("\n").map((line, i) => (
            <span key={i}>
              {formatLine(line)}
              {i < message.content.split("\n").length - 1 && <br />}
            </span>
          ))}
        </div>
        
        {message.metadata && (
          <div className="smart-analysis-card">
            <div className="analysis-header">
              <Sparkles size={14} className="sparkle-icon" />
              <span>Smart Analysis Results</span>
            </div>
            <div className="analysis-grid">
              <div className="analysis-item">
                <span className="analysis-label">Format</span>
                <span className="analysis-value">CSV</span>
              </div>
              <div className="analysis-item">
                <span className="analysis-label">Rows</span>
                <span className="analysis-value">{message.metadata.row_count}</span>
              </div>
            </div>
            <div className="analysis-columns">
              <div className="analysis-label">Identified Columns</div>
              <div className="column-tags">
                {message.metadata.columns?.map(col => (
                  <span key={col} className="column-tag">
                    <Table size={10} />
                    {col}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function formatLine(line) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    const codeParts = part.split(/(`[^`]+`)/g);
    return codeParts.map((cp, j) => {
      if (cp.startsWith("`") && cp.endsWith("`")) {
        return <code key={`${i}-${j}`}>{cp.slice(1, -1)}</code>;
      }
      return cp;
    });
  });
}

function TypingIndicator() {
  return (
    <motion.div
      className="chat-bubble assistant"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="bubble-avatar">
        <Bot size={16} />
      </div>
      <div className="bubble-content">
        <div className="typing-indicator">
          <span />
          <span />
          <span />
        </div>
      </div>
    </motion.div>
  );
}
