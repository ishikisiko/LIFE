/*
  # Add OpenClaw Sessions Tracking Table

  ## Summary
  Adds a table to track OpenClaw Gateway sub-agent sessions spawned during council deliberations.
  This allows the system to correlate gateway session keys with council cases and agent seats,
  enabling status polling, result retrieval, and audit trails.

  ## New Tables
  - `openclaw_sessions`
    - `id` (uuid, primary key)
    - `case_id` (uuid, FK to cases) — which council case this session belongs to
    - `agent_name` (text) — the seat name (reality_mirror, commitment_officer, etc.)
    - `agent_id` (text) — the OpenClaw agentId used to spawn (council-reality-mirror, etc.)
    - `session_key` (text) — the childSessionKey returned by OpenClaw sessions_spawn
    - `run_id` (text) — the runId returned by OpenClaw sessions_spawn
    - `status` (text) — pending | running | completed | failed | timed_out
    - `mode` (text) — "openclaw" or "fallback"
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  ## Security
  - RLS enabled with service-role-only write access (Edge Functions use service role key)
  - No direct public read/write — all access is through the backend Edge Functions
*/

CREATE TABLE IF NOT EXISTS openclaw_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  agent_name text NOT NULL DEFAULT '',
  agent_id text NOT NULL DEFAULT '',
  session_key text NOT NULL DEFAULT '',
  run_id text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  mode text NOT NULL DEFAULT 'openclaw',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS openclaw_sessions_case_id_idx ON openclaw_sessions(case_id);
CREATE INDEX IF NOT EXISTS openclaw_sessions_session_key_idx ON openclaw_sessions(session_key);

ALTER TABLE openclaw_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can insert openclaw sessions"
  ON openclaw_sessions FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE POLICY "Service role can update openclaw sessions"
  ON openclaw_sessions FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role can select openclaw sessions"
  ON openclaw_sessions FOR SELECT
  TO service_role
  USING (true);
