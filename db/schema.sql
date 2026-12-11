-- Tables for the website admin. Safe to run more than once: `pnpm db:setup`.

-- Content the owner has edited, one row per admin section. A section with no
-- row shows the original content from lib/content/sections.ts.
create table if not exists content (
  section    text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text not null
);

-- Enquiries sent through the contact form.
create table if not exists enquiries (
  id         integer generated always as identity primary key,
  created_at timestamptz not null default now(),
  name       text not null,
  phone      text not null,
  email      text not null default '',
  area       text not null default '',
  message    text not null default '',
  status     text not null default 'new' check (status in ('new', 'handled')),
  note       text not null default '',
  handled_at timestamptz
);
create index if not exists enquiries_status_created_at on enquiries (status, created_at desc);

-- Sign-in links emailed to the owner. Only a hash of each link's token is kept.
create table if not exists login_tokens (
  token_hash text primary key,
  email      text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Signed-in browsers. Only a hash of each session cookie is kept.
create table if not exists sessions (
  id_hash    text primary key,
  email      text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
