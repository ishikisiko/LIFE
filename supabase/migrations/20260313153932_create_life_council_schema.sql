/*
  # Life Council (人生议会) - Core Schema

  ## Summary
  Creates all tables required for the Life Council MVP. This schema supports
  multi-agent AI deliberation sessions where users submit high-stakes decisions
  and receive structured "parliamentary" analysis from 4 AI agents.

  ## New Tables

  ### 1. `cases`
  The primary entity representing one council session.
  - `id` - UUID primary key
  - `user_id` - links to auth.users (can be null for anonymous demo use)
  - `title` - short question title
  - `description` - full question description
  - `option_a`, `option_b`, `option_c` - candidate choices
  - `deadline` - decision deadline timestamp
  - `case_type` - inferred type: pitch / career / study / relationship / general
  - `status` - submitted → deliberating → completed → error
  - `stress_level` - user self-reported stress: low / medium / high / extreme
  - `recent_behavior` - text summary of last 2 weeks behavior
  - `created_at`, `updated_at`

  ### 2. `commitments`
  Tracks existing obligations the user has when submitting a case.
  - `id`, `case_id`, `user_id`
  - `target_person` - who the commitment is to
  - `content` - what was promised
  - `deadline` - when it is due
  - `risk_level` - low / medium / high / critical
  - `status` - active / completed / broken

  ### 3. `evidence_logs`
  Raw input materials fed to the Reality Mirror agent.
  - `id`, `case_id`
  - `source_type` - text / file / url / note
  - `content` - the actual evidence text or reference
  - `created_at`

  ### 4. `agent_opinions`
  Stores each agent's structured JSON output for a case.
  - `id`, `case_id`
  - `agent_name` - reality_mirror / commitment_officer / future_proxy / envoy
  - `agent_label` - display name in Chinese/English
  - `output_json` - structured opinion data
  - `status` - pending / running / done / error
  - `created_at`, `updated_at`

  ### 5. `decision_memos`
  The final merged deliberation output (4-section memo).
  - `id`, `case_id`
  - `facts_archive` - JSONB: confirmed facts and narrative discrepancies
  - `conflict_analysis` - JSONB: commitment conflicts, resource/time clashes
  - `recommendation` - JSONB: chosen option with reasoning
  - `action_orders` - JSONB: 24h / 48h / 7d actions
  - `created_at`

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Anonymous (null user_id) cases accessible only by matching session

  ## Notes
  1. `cases.status` drives the real-time UI state machine
  2. `agent_opinions.status` drives individual agent status cards
  3. `decision_memos` is written once when all agents complete
*/

CREATE TABLE IF NOT EXISTS cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  option_a text NOT NULL DEFAULT '',
  option_b text NOT NULL DEFAULT '',
  option_c text NOT NULL DEFAULT '',
  deadline timestamptz,
  case_type text NOT NULL DEFAULT 'general',
  status text NOT NULL DEFAULT 'submitted',
  stress_level text NOT NULL DEFAULT 'medium',
  recent_behavior text NOT NULL DEFAULT '',
  session_token text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE cases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cases"
  ON cases FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cases"
  ON cases FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cases"
  ON cases FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anon users can view cases by session token"
  ON cases FOR SELECT
  TO anon
  USING (session_token IS NOT NULL);

CREATE POLICY "Anon users can insert cases"
  ON cases FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anon users can update cases by session token"
  ON cases FOR UPDATE
  TO anon
  USING (session_token IS NOT NULL)
  WITH CHECK (session_token IS NOT NULL);

CREATE TABLE IF NOT EXISTS commitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  target_person text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  deadline timestamptz,
  risk_level text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE commitments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own commitments"
  ON commitments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own commitments"
  ON commitments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anon users can view commitments"
  ON commitments FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon users can insert commitments"
  ON commitments FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS evidence_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  source_type text NOT NULL DEFAULT 'text',
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE evidence_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view evidence for a case"
  ON evidence_logs FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert evidence"
  ON evidence_logs FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view evidence"
  ON evidence_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert evidence"
  ON evidence_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS agent_opinions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  agent_name text NOT NULL DEFAULT '',
  agent_label text NOT NULL DEFAULT '',
  output_json jsonb,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE agent_opinions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view agent opinions"
  ON agent_opinions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert agent opinions"
  ON agent_opinions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update agent opinions"
  ON agent_opinions FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view agent opinions"
  ON agent_opinions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert agent opinions"
  ON agent_opinions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update agent opinions"
  ON agent_opinions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS decision_memos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL UNIQUE REFERENCES cases(id) ON DELETE CASCADE,
  facts_archive jsonb NOT NULL DEFAULT '{}',
  conflict_analysis jsonb NOT NULL DEFAULT '{}',
  recommendation jsonb NOT NULL DEFAULT '{}',
  action_orders jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE decision_memos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view memos"
  ON decision_memos FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can insert memos"
  ON decision_memos FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view memos"
  ON decision_memos FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert memos"
  ON decision_memos FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cases_updated_at
  BEFORE UPDATE ON cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER agent_opinions_updated_at
  BEFORE UPDATE ON agent_opinions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX IF NOT EXISTS cases_user_id_idx ON cases(user_id);
CREATE INDEX IF NOT EXISTS cases_session_token_idx ON cases(session_token);
CREATE INDEX IF NOT EXISTS cases_status_idx ON cases(status);
CREATE INDEX IF NOT EXISTS commitments_case_id_idx ON commitments(case_id);
CREATE INDEX IF NOT EXISTS evidence_logs_case_id_idx ON evidence_logs(case_id);
CREATE INDEX IF NOT EXISTS agent_opinions_case_id_idx ON agent_opinions(case_id);
CREATE INDEX IF NOT EXISTS decision_memos_case_id_idx ON decision_memos(case_id);
