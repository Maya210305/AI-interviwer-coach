// client/src/pages/ChatPage.jsx — AI Interview Coach Chat page
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Plus, MessageSquare, Trash2, Bot, User,
  Sparkles, AlertCircle
} from 'lucide-react';
import {
  sendChatMessage,
  listConversations,
  getConversation,
  deleteConversation,
} from '../services/api';
import Navbar from '../components/Navbar';
import { InlineSpinner } from '../components/LoadingSpinner';

const STARTER_PROMPTS = [
  'How do I structure a great STAR method answer?',
  'Give me 5 common system design topics for senior engineers.',
  'How should I answer "What is your biggest weakness?"',
  'Help me practice a 60-second "Tell me about yourself" pitch.',
];

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    listConversations()
      .then((res) => setConversations(res.conversations || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const selectConversation = async (id) => {
    if (id === activeConvId) return;
    setActiveConvId(id);
    setLoadingMessages(true);
    setError('');
    try {
      const res = await getConversation(id);
      setMessages(res.messages || []);
    } catch (err) {
      setError(err.message || 'Failed to load conversation');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleNewChat = () => {
    setActiveConvId(null);
    setMessages([]);
    setError('');
  };

  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConvId === id) {
        handleNewChat();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete conversation');
    }
  };

  const sendMessageText = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setInput('');
    setError('');
    setSending(true);

    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await sendChatMessage({
        message: trimmed,
        conversation_id: activeConvId || undefined,
      });

      const assistantMsg = {
        id: res.message_id || `asst-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (!activeConvId && res.conversation_id) {
        setActiveConvId(res.conversation_id);
        setConversations((prev) => [
          {
            id: res.conversation_id,
            title: res.title || trimmed.slice(0, 57),
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
    } catch (err) {
      setError(err.message || 'Failed to get AI response');
      setMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
      setInput(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageText(input);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 pt-24 pb-8 flex flex-col lg:flex-row gap-6">
        {/* Sidebar: Conversation History */}
        <aside className="lg:w-72 flex-shrink-0">
          <div className="glass-card border border-gray-200/70 dark:border-white/5 p-4 flex flex-col h-full max-h-[calc(100vh-8rem)]">
            <button
              onClick={handleNewChat}
              id="new-chat-btn"
              className="btn-primary w-full py-2.5 text-sm mb-4"
            >
              <Plus className="w-4 h-4" /> New Chat
            </button>

            <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2 px-1">
              Conversations
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
              {loadingList ? (
                <div className="space-y-2 py-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-10 rounded-xl bg-gray-200/60 dark:bg-dark-600 animate-pulse" />
                  ))}
                </div>
              ) : conversations.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">
                  No conversations yet. Ask your AI coach anything!
                </p>
              ) : (
                conversations.map((conv) => {
                  const isActive = conv.id === activeConvId;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => selectConversation(conv.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && selectConversation(conv.id)}
                      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all ${
                        isActive
                          ? 'bg-primary-50 dark:bg-primary-900/25 text-primary-700 dark:text-primary-300 font-medium'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-70" />
                        <span className="truncate">{conv.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteConversation(e, conv.id)}
                        aria-label="Delete conversation"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-gray-400 hover:text-red-500 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* Main Chat Area */}
        <main className="flex-1 flex flex-col glass-card border border-gray-200/70 dark:border-white/5 overflow-hidden min-h-[540px] max-h-[calc(100vh-8rem)]">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200/60 dark:border-white/5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-glow-blue">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-gray-100 text-base">AI Interview Coach</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Powered by Google Gemini • Practice answers, review concepts, and refine your pitch
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loadingMessages ? (
              <div className="flex items-center justify-center h-full text-gray-400 gap-2 text-sm">
                <InlineSpinner className="w-4 h-4" /> Loading messages...
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center mb-4 shadow-glow-blue">
                  <Bot className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Ask your AI Interview Coach
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Get tailored coaching on technical concepts, behavioral frameworks, or feedback on your draft answers.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessageText(prompt)}
                      className="text-left p-3 rounded-xl border border-gray-200 dark:border-white/10 hover:border-primary-400 dark:hover:border-primary-600 bg-white/60 dark:bg-dark-700/50 text-xs text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((m) => {
                  const isUser = m.role === 'user';
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isUser && (
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                          isUser
                            ? 'bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-br-sm'
                            : 'bg-gray-100 dark:bg-dark-700 text-gray-800 dark:text-gray-100 rounded-bl-sm border border-gray-200/60 dark:border-white/5'
                        }`}
                      >
                        {m.content}
                      </div>
                      {isUser && (
                        <div className="w-8 h-8 rounded-lg bg-gray-200 dark:bg-dark-600 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}

            {sending && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-100 dark:bg-dark-700 rounded-2xl px-4 py-3 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <InlineSpinner className="w-4 h-4" /> Coach is thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error banner */}
          {error && (
            <div className="mx-6 mb-2 flex items-center gap-2 px-3.5 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-4 border-t border-gray-200/60 dark:border-white/5 bg-white/60 dark:bg-dark-800/60 flex items-center gap-3"
          >
            <input
              type="text"
              id="chat-message-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Ask a question or paste a practice answer for feedback..."
              className="input-field flex-1"
            />
            <button
              type="submit"
              id="chat-send-btn"
              disabled={sending || !input.trim()}
              className="btn-primary py-3 px-5 disabled:opacity-50"
            >
              {sending ? <InlineSpinner className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
