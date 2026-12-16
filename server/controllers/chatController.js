// server/controllers/chatController.js — Persistent AI Coach Chat (SQLite + Gemini)
import crypto from 'crypto';
import db from '../services/db.js';
import { chatWithGemini } from '../services/gemini.js';

const SYSTEM_PROMPT = `You are an expert AI interview coach. You help users prepare for job interviews by:
- Answering questions about interview techniques and best practices
- Providing feedback on practice answers
- Offering tips on communication, technical explanations, and confidence
- Explaining concepts for technical, behavioral, and HR interviews
Be concise, encouraging, and actionable in your responses.`;

/**
 * POST /api/chat
 */
export async function handleChat(req, res, next) {
  try {
    const { message, conversation_id: existingConversationId } = req.body || {};
    const userId = req.user.id;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'message is required and must be a non-empty string' });
    }

    const trimmedMessage = message.trim();
    let conversationId = existingConversationId;
    let title;

    if (conversationId) {
      const conv = db
        .prepare('SELECT id, user_id, title FROM conversations WHERE id = ?')
        .get(conversationId);
      if (!conv) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
      if (conv.user_id !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      title = conv.title;
    } else {
      conversationId = crypto.randomUUID();
      title = trimmedMessage.length > 60 ? trimmedMessage.slice(0, 57) + '…' : trimmedMessage;
      db.prepare(`
        INSERT INTO conversations (id, user_id, title, created_at)
        VALUES (?, ?, ?, ?)
      `).run(conversationId, userId, title, new Date().toISOString());
    }

    const userMsgId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, created_at)
      VALUES (?, ?, 'user', ?, ?)
    `).run(userMsgId, conversationId, trimmedMessage, new Date().toISOString());

    const history = db.prepare(`
      SELECT role, content
      FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
      LIMIT 20
    `).all(conversationId);

    const geminiMessages = history.map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));

    const reply = await chatWithGemini(geminiMessages, SYSTEM_PROMPT);

    const assistantMsgId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO messages (id, conversation_id, role, content, created_at)
      VALUES (?, ?, 'assistant', ?, ?)
    `).run(assistantMsgId, conversationId, reply, new Date().toISOString());

    return res.status(200).json({
      conversation_id: conversationId,
      message_id: assistantMsgId,
      title,
      reply,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/chat/conversations
 */
export function handleListConversations(req, res, next) {
  try {
    const conversations = db.prepare(`
      SELECT id, title, created_at
      FROM conversations
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 30
    `).all(req.user.id);

    res.json({ conversations });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/chat/conversations/:id
 */
export function handleGetConversation(req, res, next) {
  try {
    const conv = db
      .prepare('SELECT id, user_id, title, created_at FROM conversations WHERE id = ?')
      .get(req.params.id);

    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    if (conv.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const messages = db.prepare(`
      SELECT id, role, content, created_at
      FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
    `).all(conv.id);

    res.json({ conversation: conv, messages });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/chat/conversations/:id
 */
export function handleDeleteConversation(req, res, next) {
  try {
    const conv = db
      .prepare('SELECT id, user_id FROM conversations WHERE id = ?')
      .get(req.params.id);

    if (!conv) return res.status(404).json({ error: 'Conversation not found' });
    if (conv.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    db.prepare('DELETE FROM conversations WHERE id = ? AND user_id = ?').run(conv.id, req.user.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}
