/**
 * server/tests/chat.test.js
 *
 * Integration test for Auth + /api/chat (SQLite + JWT + Gemini)
 * Run with: node server/tests/chat.test.js
 */
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env') });

const SERVER_URL = `http://localhost:${process.env.PORT || 5000}`;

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

async function run() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  AI Interview Coach — Auth & /api/chat Integration Test');
  console.log('═══════════════════════════════════════════════════════');

  try {
    // 1. Health check
    const { status: hs, body: hb } = await fetchJSON(`${SERVER_URL}/api/health`);
    assert(hs === 200, `GET /api/health returns 200 (got ${hs})`);
    assert(hb.status === 'ok' && hb.database === 'sqlite', `Health reports sqlite database`);

    // 2. Unauthenticated rejection
    const { status: us, body: ub } = await fetchJSON(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      body: JSON.stringify({ message: 'Hello' }),
    });
    assert(us === 401, `POST /api/chat without token returns 401 (got ${us})`);
    assert(typeof ub.error === 'string', `Unauthenticated error message present`);

    // 3. Register / sign in test user
    const email = `test_${Date.now()}@interviewai.local`;
    const { status: rs, body: rb } = await fetchJSON(`${SERVER_URL}/api/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ email, password: 'password123', displayName: 'Test Runner' }),
    });
    assert(rs === 201 && typeof rb.token === 'string', `POST /api/auth/register returns 201 and JWT`);

    const token = rb.token;

    // 4. Missing message returns 400
    const { status: ms } = await fetchJSON(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({}),
    });
    assert(ms === 400, `POST /api/chat with empty body returns 400 (got ${ms})`);

    // 5. Real chat call + DB persistence
    const { status: cs, body: cb } = await fetchJSON(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: 'What is the STAR method in one sentence?' }),
    });
    assert(cs === 200, `POST /api/chat returns 200 (got ${cs})`);
    assert(typeof cb.reply === 'string' && cb.reply.length > 0, `Reply is non-empty`);
    assert(typeof cb.conversation_id === 'string', `conversation_id returned`);

    // 6. Follow-up & history check
    const { status: fs, body: fb } = await fetchJSON(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        message: 'Give a short example.',
        conversation_id: cb.conversation_id,
      }),
    });
    assert(fs === 200 && fb.conversation_id === cb.conversation_id, `Follow-up persists in same conversation`);

    const { status: gs, body: gb } = await fetchJSON(
      `${SERVER_URL}/api/chat/conversations/${cb.conversation_id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert(gs === 200 && gb.messages?.length === 4, `Conversation has all 4 persisted messages (got ${gb.messages?.length})`);

    // 7. Clean up conversation
    const { status: ds } = await fetchJSON(
      `${SERVER_URL}/api/chat/conversations/${cb.conversation_id}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
    );
    assert(ds === 200, `DELETE conversation returns 200`);
  } catch (err) {
    console.error('\n💥 Unexpected test error:', err.message);
    failCount++;
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log(`  Results: ${passCount}/${passCount + failCount} passed, ${failCount} failed`);
  console.log('═══════════════════════════════════════════════════════\n');
  if (failCount > 0) process.exit(1);
}

run();
