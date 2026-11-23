-- ============================================================
--  AI Interview Coach — Full Supabase Schema
--
--  Run this in: Supabase Dashboard → SQL Editor → Run
--  Safe to run multiple times (uses IF NOT EXISTS).
-- ============================================================

-- ── Enable UUID generation ────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────
-- TABLE: conversations
-- Stores chat conversation threads per user
-- ─────────────────────────────────────────────────────────────
create table if not exists conversations (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  title       text        not null default 'New Conversation',
  created_at  timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- TABLE: messages
-- Stores individual chat messages within a conversation
-- ─────────────────────────────────────────────────────────────
create table if not exists messages (
  id               uuid        primary key default gen_random_uuid(),
  conversation_id  uuid        not null references conversations(id) on delete cascade,
  role             text        not null check (role in ('user', 'assistant', 'system')),
  content          text        not null,
  created_at       timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- TABLE: interviews
-- Stores completed interview session results (previously Firestore)
-- ─────────────────────────────────────────────────────────────
create table if not exists interviews (
  id                        uuid        primary key default gen_random_uuid(),
  user_id                   uuid        not null references auth.users(id) on delete cascade,
  session_id                text,
  job_role                  text        not null,
  interview_type            text        not null,
  difficulty                text        not null,
  duration                  integer     not null default 0,
  scores                    jsonb       not null default '{}',
  questions_and_evaluations jsonb       not null default '[]',
  overall_tips              jsonb       not null default '[]',
  created_at                timestamptz not null default now()
);

-- ── Indexes for fast lookups ──────────────────────────────────
create index if not exists idx_conversations_user_id    on conversations (user_id);
create index if not exists idx_messages_conversation_id on messages      (conversation_id);
create index if not exists idx_messages_created_at      on messages      (created_at);
create index if not exists idx_interviews_user_id       on interviews    (user_id);
create index if not exists idx_interviews_created_at    on interviews    (created_at);

-- ── Row Level Security (RLS) ──────────────────────────────────
alter table conversations enable row level security;
alter table messages       enable row level security;
alter table interviews     enable row level security;

-- ── conversations policies ────────────────────────────────────
create policy "conversations: owner select"
  on conversations for select
  using ( auth.uid() = user_id );

create policy "conversations: owner insert"
  on conversations for insert
  with check ( auth.uid() = user_id );

create policy "conversations: owner update"
  on conversations for update
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );

create policy "conversations: owner delete"
  on conversations for delete
  using ( auth.uid() = user_id );

-- ── messages policies ─────────────────────────────────────────
create policy "messages: owner select"
  on messages for select
  using (
    exists (
      select 1 from conversations c
      where c.id = messages.conversation_id
        and c.user_id = auth.uid()
    )
  );

create policy "messages: owner insert"
  on messages for insert
  with check (
    exists (
      select 1 from conversations c
      where c.id = messages.conversation_id
        and c.user_id = auth.uid()
    )
  );

create policy "messages: owner delete"
  on messages for delete
  using (
    exists (
      select 1 from conversations c
      where c.id = messages.conversation_id
        and c.user_id = auth.uid()
    )
  );

-- ── interviews policies ───────────────────────────────────────
create policy "interviews: owner select"
  on interviews for select
  using ( auth.uid() = user_id );

create policy "interviews: owner insert"
  on interviews for insert
  with check ( auth.uid() = user_id );

create policy "interviews: owner update"
  on interviews for update
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );

create policy "interviews: owner delete"
  on interviews for delete
  using ( auth.uid() = user_id );

-- ── Verification ──────────────────────────────────────────────
-- After running, confirm with:
-- select tablename, rowsecurity from pg_tables
-- where tablename in ('conversations', 'messages', 'interviews');
