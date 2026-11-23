// server/controllers/chatController.js — Supabase + Claude chat flow
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase.js';
import { chatWithGemini } from '../services/gemini.js';
import crypto from 'crypto';

const SYSTEM_PROMPT = `You are an expert AI interview coach. You help users prepare for job interviews by:
- Answering questions about interview techniques and best practices
- Providing feedback on practice answers
- Offering tips on body language, communication, and confidence
- Explaining concepts for technical, behavioral, and HR interviews
Be concise, encouraging, and actionable in your responses.`;

/**
 * POST /api/chat
 *
 * Body:
 *   message         {string}  required — the user's message
 *   conversation_id {string}  optional — existing conversation UUID;
 *                              if omitted a new conversation is created
 *
 * Response 200:
 *   { conversation_id, message_id, reply }
 *
 * Response 400: missing message
 * Response 401: invalid / missing auth token (handled by middleware)
 * Response 500: internal error
 */
export async function handleChat(req, res, next) {
  try {
    const { message, conversation_id: existingConversationId } = req.body;
    const user = req.user; // set by verifySupabaseToken middleware

    // ── Input validation ─────────────────────────────────────────────────────
    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ error: 'message is required and must be a non-empty string' });
    }

    const trimmedMessage = message.trim();

    // ── DEMO MODE: Supabase not configured — skip all DB operations ──────────
    const demoMode = process.env.DEMO_MODE === 'true' || !isSupabaseConfigured();

    if (demoMode) {
      // Use provided conversation ID or generate a stable fake one
      const conversationId = existingConversationId || crypto.randomUUID();

      // Call Gemini (or get demo stub if GEMINI_API_KEY not set)
      const geminiMessages = [{ role: 'user', content: trimmedMessage }];
      const reply = await chatWithGemini(geminiMessages, SYSTEM_PROMPT);

      return res.status(200).json({
        conversation_id: conversationId,
        message_id: crypto.randomUUID(),
        reply,
        _demo: true, // flag indicating DB was not used
      });
    }

    // ── User-scoped Supabase client (RLS enforced automatically) ─────────────
    const supabase = getSupabaseClient(req.token); // raw JWT stored by middleware

    // ── Resolve or create conversation ───────────────────────────────────────
    let conversationId = existingConversationId;

    if (!conversationId) {
      // Auto-generate a title from the first ~60 chars of the message
      const title = trimmedMessage.length > 60
        ? trimmedMessage.slice(0, 57) + '\u2026'
        : trimmedMessage;

      const { data: conv, error: convErr } = await supabase
        .from('conversations')
        .insert({ user_id: user.id, title })
        .select('id')
        .single();

      if (convErr) {
        console.error('\u274c Failed to create conversation:', convErr.message);
        throw Object.assign(new Error('Failed to create conversation: ' + convErr.message), { statusCode: 500 });
      }

      conversationId = conv.id;
    }

    // ── Save user message ────────────────────────────────────────────────────
    const { error: userMsgErr } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, role: 'user', content: trimmedMessage });

    if (userMsgErr) {
      console.error('\u274c Failed to save user message:', userMsgErr.message);
      throw Object.assign(new Error('Failed to save message: ' + userMsgErr.message), { statusCode: 500 });
    }

    // ── Fetch recent conversation history for context (last 20 messages) ────
    const { data: history, error: histErr } = await supabase
      .from('messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(20);

    if (histErr) {
      console.error('\u274c Failed to fetch history:', histErr.message);
      throw Object.assign(new Error('Failed to fetch conversation history'), { statusCode: 500 });
    }

    // Build message array (must start with 'user', alternate roles)
    const geminiMessages = (history || []).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }));

    // ── Call Gemini ──────────────────────────────────────────────────────────
    const reply = await chatWithGemini(geminiMessages, SYSTEM_PROMPT);

    // ── Save assistant reply ─────────────────────────────────────────────────
    const { data: assistantMsg, error: asstErr } = await supabase
      .from('messages')
      .insert({ conversation_id: conversationId, role: 'assistant', content: reply })
      .select('id')
      .single();

    if (asstErr) {
      console.error('\u274c Failed to save assistant reply:', asstErr.message);
      // Non-fatal — reply was generated, just log and continue
    }

    // ── Return response ──────────────────────────────────────────────────────
    return res.status(200).json({
      conversation_id: conversationId,
      message_id: assistantMsg?.id ?? null,
      reply,
    });
  } catch (error) {
    next(error);
  }
}
