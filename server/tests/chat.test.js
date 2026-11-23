/**
 * server/tests/chat.test.js
 *
 * Integration test for POST /api/chat
 *
 * Run with:
 *   node server/tests/chat.test.js
 *
 * The test operates in two modes:
 *   DEMO MODE (default) — when Supabase credentials are placeholders,
 *     the test calls the live server in demo mode (no auth token needed)
 *     and verifies the shape of the response.
 *
 *   LIVE MODE — when SUPABASE_URL, SUPABASE_ANON_KEY, and a test user's
 *     SUPABASE_TEST_EMAIL + SUPABASE_TEST_PASSWORD are set, it signs in,
 *     sends a real request, and confirms the reply was saved to the DB.
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env from server directory
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

// ── Config ──────────────────────────────────────────────────────────────────
const SERVER_URL   = `http://localhost:${process.env.PORT || 5000}`;
const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || '';
const TEST_EMAIL   = process.env.SUPABASE_TEST_EMAIL || '';
const TEST_PASS    = process.env.SUPABASE_TEST_PASSWORD || '';

const DEMO_MODE =
  !SUPABASE_URL ||
  SUPABASE_URL.includes('your_supabase') ||
  !SUPABASE_KEY ||
  SUPABASE_KEY.includes('your_supabase');

// ── Helpers ──────────────────────────────────────────────────────────────────
let passCount = 0;
let failCount = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✅ PASS — ${label}`);
    passCount++;
  } else {
    console.error(`  ❌ FAIL — ${label}`);
    failCount++;
  }
}

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

// ── Tests ────────────────────────────────────────────────────────────────────

async function testHealthCheck() {
  console.log('\n📋 Test: Health check');
  const { status, body } = await fetchJSON(`${SERVER_URL}/api/health`);
  assert(status === 200, `GET /api/health returns 200 (got ${status})`);
  assert(body.status === 'ok', `Response body has status: "ok"`);
}

async function testUnauthenticatedRejection() {
  if (DEMO_MODE) {
    console.log('\n📋 Test: Unauthenticated rejection (SKIPPED — demo mode bypasses auth)');
    return;
  }
  console.log('\n📋 Test: Unauthenticated rejection');
  const { status, body } = await fetchJSON(`${SERVER_URL}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({ message: 'Hello' }),
  });
  assert(status === 401, `POST /api/chat without token returns 401 (got ${status})`);
  assert(typeof body.error === 'string', `Response has error field`);
}

async function testMissingMessage() {
  console.log('\n📋 Test: Missing message field returns 400');
  const headers = DEMO_MODE ? {} : {};
  const { status, body } = await fetchJSON(`${SERVER_URL}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({}),
    headers,
  });
  // In demo mode: 400 (message validation)
  // In live mode without token: 401
  assert(
    status === 400 || status === 401,
    `POST /api/chat with missing message returns 400 or 401 (got ${status})`
  );
}

async function testDemoChatFlow() {
  if (!DEMO_MODE) return; // Live mode handled separately

  console.log('\n📋 Test: Demo chat flow (DEMO_MODE=true or Supabase not configured)');
  const testMessage = 'What is the STAR method for behavioral interviews?';

  const { status, body } = await fetchJSON(`${SERVER_URL}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({ message: testMessage }),
  });

  assert(status === 200, `POST /api/chat returns 200 (got ${status})`);
  assert(typeof body.reply === 'string' && body.reply.length > 0, `Response has non-empty reply`);
  assert(typeof body.conversation_id === 'string', `Response has conversation_id`);

  if (body.reply) {
    console.log(`\n  💬 Claude's reply (first 200 chars):\n  "${body.reply.slice(0, 200)}..."`);
  }

  // Second call — follow-up in same conversation
  if (body.conversation_id) {
    console.log('\n📋 Test: Follow-up message in same conversation');
    const { status: s2, body: b2 } = await fetchJSON(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      body: JSON.stringify({
        message: 'Give me an example answer using that method',
        conversation_id: body.conversation_id,
      }),
    });
    assert(s2 === 200, `Follow-up returns 200 (got ${s2})`);
    assert(b2.conversation_id === body.conversation_id, `Same conversation_id returned`);
    assert(typeof b2.reply === 'string' && b2.reply.length > 0, `Follow-up has a reply`);
  }
}

async function testLiveChatFlow() {
  if (DEMO_MODE) return; // Demo mode handled separately

  if (!TEST_EMAIL || !TEST_PASS) {
    console.log('\n📋 Test: Live Supabase chat flow (SKIPPED — set SUPABASE_TEST_EMAIL and SUPABASE_TEST_PASSWORD in .env)');
    return;
  }

  console.log('\n📋 Test: Live Supabase chat flow');

  // Dynamically import Supabase client only in live mode
  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  // Sign in test user
  const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
    email: TEST_EMAIL,
    password: TEST_PASS,
  });

  assert(!authErr, `Sign in succeeded (error: ${authErr?.message ?? 'none'})`);
  if (authErr) return;

  const token = authData.session.access_token;
  assert(typeof token === 'string', `Got access token`);

  // Send message
  const testMessage = 'How should I prepare for a technical interview at a FAANG company?';
  const { status, body } = await fetchJSON(`${SERVER_URL}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({ message: testMessage }),
    headers: { Authorization: `Bearer ${token}` },
  });

  assert(status === 200, `POST /api/chat returns 200 (got ${status})`);
  assert(typeof body.reply === 'string' && body.reply.length > 0, `Response has non-empty reply`);
  assert(typeof body.conversation_id === 'string', `Response has conversation_id`);
  assert(typeof body.message_id === 'string', `Response has message_id`);

  if (body.reply) {
    console.log(`\n  💬 Claude's reply (first 200 chars):\n  "${body.reply.slice(0, 200)}..."`);
  }

  // Verify assistant reply was saved to the DB
  if (body.conversation_id && body.message_id) {
    console.log('\n📋 Test: Verify assistant reply persisted to DB');
    const { data: savedMsg, error: dbErr } = await supabase
      .from('messages')
      .select('id, role, content')
      .eq('id', body.message_id)
      .single();

    assert(!dbErr, `DB query succeeded (error: ${dbErr?.message ?? 'none'})`);
    assert(savedMsg?.role === 'assistant', `Saved message has role "assistant"`);
    assert(savedMsg?.content === body.reply, `Saved message content matches reply`);
  }

  // Sign out
  await supabase.auth.signOut();
  console.log('  🔓 Signed out successfully');
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  AI Interview Coach — /api/chat Integration Test');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Server: ${SERVER_URL}`);
  console.log(`  Mode:   ${DEMO_MODE ? 'DEMO (Supabase not configured)' : 'LIVE (Supabase configured)'}`);
  console.log('═══════════════════════════════════════════════════════');

  try {
    await testHealthCheck();
    await testUnauthenticatedRejection();
    await testMissingMessage();
    await testDemoChatFlow();
    await testLiveChatFlow();
  } catch (err) {
    console.error('\n💥 Unexpected test error:', err.message);
    if (err.cause) console.error('   Cause:', err.cause.message);
    failCount++;
  }

  console.log('\n═══════════════════════════════════════════════════════');
  const total = passCount + failCount;
  console.log(`  Results: ${passCount}/${total} passed, ${failCount} failed`);
  console.log('═══════════════════════════════════════════════════════\n');

  if (failCount > 0) process.exit(1);
}

run();
