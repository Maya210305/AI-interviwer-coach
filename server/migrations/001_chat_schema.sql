-- ============================================================
--  001_chat_schema.sql
--  AI Interview Coach — Chat schema with Row Level Security
--
--  Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ── Enable UUID generation ────────────────────────────────────
create extension if not exists "pgcrypto";

-- ── conversations ─────────────────────────────────────────────
create table if not exists conversations (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users(id) on delete cascade,
  title       text        not null default 'New Conversation',
  created_at  timestamptz not null default now()
);

-- ── messages ──────────────────────────────────────────────────
create table if not exists messages (
  id               uuid        primary key default gen_random_uuid(),
  conversation_id  uuid        not null references conversations(id) on delete cascade,
  role             text        not null check (role in ('user', 'assistant', 'system')),
  content          text        not null,
  created_at       timestamptz not null default now()
);

-- Indexes for fast lookups
create index if not exists idx_conversations_user_id   on conversations (user_id);
create index if not exists idx_messages_conversation_id on messages     (conversation_id);
create index if not exists idx_messages_created_at      on messages     (created_at);

-- ── Row Level Security ────────────────────────────────────────
alter table conversations enable row level security;
alter table messages       enable row level security;

-- conversations: users can only access their own rows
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

-- messages: users can only access messages in their own conversations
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

-- ── Done ──────────────────────────────────────────────────────
-- To verify:
--   select tablename, rowsecurity from pg_tables
--   where tablename in ('conversations', 'messages');
