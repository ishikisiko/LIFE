import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

function getOpenClawGatewayUrl(): string {
  return Deno.env.get("OPENCLAW_GATEWAY_URL") || "http://localhost:18789";
}

function getOpenClawApiKey(): string {
  return Deno.env.get("OPENCLAW_API_KEY") || "";
}

function detectCaseType(title: string, description: string): string {
  const text = `${title} ${description}`.toLowerCase();
  if (text.match(/创业|pitch|demo|项目|startup|融资|投资/)) return "pitch";
  if (text.match(/offer|实习|工作|求职|career|职业|公司/)) return "career";
  if (text.match(/课程|学业|考试|论文|学习|study|school|大学/)) return "study";
  if (text.match(/关系|感情|朋友|家人|partner|relationship|分手/)) return "relationship";
  return "general";
}

function getEnvoyForType(caseType: string): { agentId: string; name: string; label: string; labelCn: string } {
  const envoys: Record<string, { agentId: string; name: string; label: string; labelCn: string }> = {
    pitch: { agentId: "council-envoy-pitch", name: "pitch_war_room", label: "Pitch War Room", labelCn: "路演战情室" },
    career: { agentId: "council-envoy-career", name: "negotiation_envoy", label: "Negotiation Envoy", labelCn: "谈判特使" },
    study: { agentId: "council-envoy-study", name: "semester_rebuilder", label: "Semester Rebuilder", labelCn: "学期重建官" },
    relationship: { agentId: "council-envoy-relationship", name: "conflict_repair_envoy", label: "Conflict Repair Envoy", labelCn: "关系修复特使" },
    general: { agentId: "council-envoy-general", name: "strategic_envoy", label: "Strategic Envoy", labelCn: "战略特使" },
  };
  return envoys[caseType] || envoys.general;
}

async function spawnSubAgent(
  agentId: string,
  task: string,
  label: string
): Promise<{ runId: string; childSessionKey: string } | null> {
  const gatewayUrl = getOpenClawGatewayUrl();
  const apiKey = getOpenClawApiKey();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  try {
    const response = await fetch(`${gatewayUrl}/api/sessions/spawn`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        agentId,
        task,
        label,
        mode: "run",
        runTimeoutSeconds: 120,
        cleanup: "keep",
      }),
    });

    if (!response.ok) {
      console.error(`Failed to spawn ${agentId}:`, await response.text());
      return null;
    }

    return await response.json();
  } catch (err) {
    console.error(`Error spawning ${agentId}:`, err);
    return null;
  }
}

async function pollSubAgentResult(
  childSessionKey: string,
  timeoutMs = 130000
): Promise<string | null> {
  const gatewayUrl = getOpenClawGatewayUrl();
  const apiKey = getOpenClawApiKey();
  const start = Date.now();

  const headers: Record<string, string> = {};
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 3000));

    try {
      const response = await fetch(
        `${gatewayUrl}/api/sessions/history?sessionKey=${encodeURIComponent(childSessionKey)}&limit=1`,
        { headers }
      );

      if (!response.ok) continue;

      const data = await response.json();
      const messages: Array<{ role: string; content: string; status?: string }> = data.messages || data.history || [];

      const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
      if (lastAssistant?.content) {
        return lastAssistant.content;
      }

      const status = data.status;
      if (status === "completed" || status === "failed" || status === "timed_out") {
        return lastAssistant?.content || null;
      }
    } catch (err) {
      console.error(`Poll error for ${childSessionKey}:`, err);
    }
  }

  return null;
}

function parseAgentOutput(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    return null;
  } catch {
    return null;
  }
}

async function updateAgentStatus(
  caseId: string,
  agentName: string,
  status: string,
  outputJson?: Record<string, unknown>
) {
  const update: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (outputJson) update.output_json = outputJson;

  await supabase
    .from("agent_opinions")
    .update(update)
    .eq("case_id", caseId)
    .eq("agent_name", agentName);
}

function buildRealityMirrorTask(
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[],
  evidence: Record<string, unknown>[]
): string {
  return `You are the Reality Mirror (现实副本机). Analyze this case and return ONLY valid JSON.

Case:
Title: ${caseData.title}
Description: ${caseData.description}
Options: A) ${caseData.option_a}  B) ${caseData.option_b}  C) ${caseData.option_c}
Deadline: ${caseData.deadline || "Not specified"}
Stress Level: ${caseData.stress_level}
Recent 2-week behavior: ${caseData.recent_behavior || "Not provided"}

Evidence: ${evidence.map((e) => (e as { content: string }).content).join("\n") || "None"}
Commitments count: ${commitments.length}

Return this exact JSON structure (all text values in Chinese):
{"confirmed_facts":["fact1","fact2"],"narrative_discrepancies":[{"claim":"belief","reality":"evidence","severity":"low|medium|high"}],"risk_signals":["signal1"],"resource_snapshot":{"time_available":"assessment","energy_level":"assessment","capability_match":"assessment"},"summary":"2-3 sentence Chinese summary"}`;
}

function buildCommitmentOfficerTask(
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[]
): string {
  return `You are the Commitment Officer (承诺官). Analyze this case and return ONLY valid JSON.

Case:
Title: ${caseData.title}
Options: A) ${caseData.option_a}  B) ${caseData.option_b}  C) ${caseData.option_c}
Deadline: ${caseData.deadline || "Not specified"}

Commitments:
${commitments.length > 0 ? commitments.map((c) => `- To: ${(c as { target_person: string }).target_person} | Promise: ${(c as { content: string }).content} | Due: ${(c as { deadline?: string }).deadline || "ongoing"} | Risk: ${(c as { risk_level: string }).risk_level}`).join("\n") : "None"}

Return this exact JSON structure (all text values in Chinese):
{"commitment_inventory":[{"target":"person","commitment":"promise","deadline":"when","risk_if_broken":"low|medium|high|critical"}],"conflict_map":[{"commitment_a":"desc","commitment_b":"desc","conflict_type":"time|resource|attention|identity","severity":"low|medium|high"}],"breach_costs":[{"commitment":"desc","cost_if_broken":"consequence","cost_level":"low|medium|high|critical"}],"reorder_recommendation":[{"rank":1,"commitment":"highest priority","reason":"why"}],"low_value_to_cut":["item"],"summary":"2-3 sentence Chinese summary"}`;
}

function buildFutureProxyTask(caseData: Record<string, unknown>): string {
  return `You are the Future Proxy (未来代理人). Analyze this case and return ONLY valid JSON.

Case:
Title: ${caseData.title}
Description: ${caseData.description}
Options: A) ${caseData.option_a}  B) ${caseData.option_b}  C) ${caseData.option_c}
Deadline: ${caseData.deadline || "Not specified"}
Stress Level: ${caseData.stress_level}

Return this exact JSON structure (all text values in Chinese):
{"path_a":{"option":"${(caseData as { option_a: string }).option_a}","short_term_gains":["gain1"],"long_term_costs":["cost1"],"irreversible_risks":["risk1"],"probability_of_regret":"low|medium|high","key_assumption":"assumes..."},"path_b":{"option":"${(caseData as { option_b: string }).option_b}","short_term_gains":["gain1"],"long_term_costs":["cost1"],"irreversible_risks":["risk1"],"probability_of_regret":"low|medium|high","key_assumption":"assumes..."},"path_c":{"option":"${(caseData as { option_c: string }).option_c}","short_term_gains":["gain1"],"long_term_costs":["cost1"],"irreversible_risks":["risk1"],"probability_of_regret":"low|medium|high","key_assumption":"assumes..."},"dominant_path":"a|b|c","dominant_reason":"reason","summary":"2-3 sentence Chinese summary"}`;
}

function buildEnvoyTask(
  caseData: Record<string, unknown>,
  envoy: { agentId: string; labelCn: string },
  realitySummary: string,
  commitmentSummary: string,
  futurePath: string,
  futureReason: string
): string {
  return `You are a special envoy delegate (${envoy.labelCn}). Analyze this case and return ONLY valid JSON.

Case:
Title: ${caseData.title}
Options: A) ${caseData.option_a}  B) ${caseData.option_b}  C) ${caseData.option_c}
Deadline: ${caseData.deadline || "Not specified"}

Council findings so far:
Reality Mirror: ${realitySummary}
Commitment Officer: ${commitmentSummary}
Future Proxy recommends: Path ${futurePath.toUpperCase()} — ${futureReason}

Your job: add ONLY the scene-specific insight the permanent seats missed.

Return this exact JSON structure (all text values in Chinese):
{"scene_diagnosis":"one sentence","minimum_winning_move":"action in 48h","scene_specific_risks":["risk1","risk2"],"quick_wins":["24h action","48h action"],"red_lines":["do not do this"],"verdict":"a|b|c","verdict_reason":"reason","summary":"2-3 sentence Chinese summary"}`;
}

function buildGovernorSynthesisTask(
  caseData: Record<string, unknown>,
  reality: Record<string, unknown>,
  commitment: Record<string, unknown>,
  future: Record<string, unknown>,
  envoy: Record<string, unknown>,
  envoyInfo: { labelCn: string }
): string {
  return `You are the Governor (议长) of the Life Council. Synthesize four council seats into a final Decision Memo. Return ONLY valid JSON with all text values in Chinese.

Case: ${caseData.title}
Options: A) ${caseData.option_a}  B) ${caseData.option_b}  C) ${caseData.option_c}

Reality Mirror summary: ${(reality as { summary: string }).summary}
Commitment Officer summary: ${(commitment as { summary: string }).summary}
Future Proxy summary: ${(future as { summary: string }).summary}
${envoyInfo.labelCn} summary: ${(envoy as { summary: string }).summary}

Future Proxy recommends: Path ${(future as { dominant_path: string }).dominant_path?.toUpperCase()}
${envoyInfo.labelCn} recommends: Option ${(envoy as { verdict: string }).verdict?.toUpperCase()}

Return this exact JSON structure:
{"facts_archive":{"verified_facts":["fact1","fact2","fact3"],"key_discrepancy":"gap between belief and reality","resource_assessment":"honest assessment"},"conflict_analysis":{"primary_conflict":"main tension","commitment_conflicts":["conflict1","conflict2"],"internal_conflicts":["tension1","tension2"],"conflict_severity":"low|medium|high|critical"},"recommendation":{"chosen_option":"a|b|c","chosen_label":"exact text of chosen option","confidence":"low|medium|high","core_reason":"most important reason","supporting_reasons":["reason2","reason3"],"tradeoffs_accepted":["what we give up"]},"action_orders":[{"timeframe":"24h","action":"specific action","owner":"user","purpose":"why"},{"timeframe":"24h","action":"action2","owner":"user","purpose":"why"},{"timeframe":"48h","action":"action3","owner":"user","purpose":"why"},{"timeframe":"7d","action":"action4","owner":"user","purpose":"why"},{"timeframe":"7d","action":"action5","owner":"user","purpose":"why"}]}`;
}

async function runGovernorSynthesisViaGateway(
  caseData: Record<string, unknown>,
  reality: Record<string, unknown>,
  commitment: Record<string, unknown>,
  future: Record<string, unknown>,
  envoy: Record<string, unknown>,
  envoyInfo: { labelCn: string }
): Promise<{ facts_archive: unknown; conflict_analysis: unknown; recommendation: unknown; action_orders: unknown } | null> {
  const task = buildGovernorSynthesisTask(caseData, reality, commitment, future, envoy, envoyInfo);

  const spawn = await spawnSubAgent("council-governor", task, "governor-synthesis");
  if (!spawn) return null;

  const raw = await pollSubAgentResult(spawn.childSessionKey);
  const parsed = parseAgentOutput(raw);
  if (!parsed) return null;

  return {
    facts_archive: parsed.facts_archive,
    conflict_analysis: parsed.conflict_analysis,
    recommendation: parsed.recommendation,
    action_orders: parsed.action_orders,
  };
}

async function runDeliberation(
  caseId: string,
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[],
  evidence: Record<string, unknown>[],
  envoyInfo: { agentId: string; name: string; label: string; labelCn: string }
) {
  try {
    await updateAgentStatus(caseId, "reality_mirror", "running");

    const [realitySpawn, commitmentSpawn, futureSpawn] = await Promise.all([
      spawnSubAgent(
        "council-reality-mirror",
        buildRealityMirrorTask(caseData, commitments, evidence),
        "reality-mirror"
      ),
      spawnSubAgent(
        "council-commitment-officer",
        buildCommitmentOfficerTask(caseData, commitments),
        "commitment-officer"
      ),
      spawnSubAgent(
        "council-future-proxy",
        buildFutureProxyTask(caseData),
        "future-proxy"
      ),
    ]);

    await updateAgentStatus(caseId, "commitment_officer", "running");
    await updateAgentStatus(caseId, "future_proxy", "running");

    const [realityRaw, commitmentRaw, futureRaw] = await Promise.all([
      realitySpawn ? pollSubAgentResult(realitySpawn.childSessionKey) : Promise.resolve(null),
      commitmentSpawn ? pollSubAgentResult(commitmentSpawn.childSessionKey) : Promise.resolve(null),
      futureSpawn ? pollSubAgentResult(futureSpawn.childSessionKey) : Promise.resolve(null),
    ]);

    const realityOutput = parseAgentOutput(realityRaw) || { summary: "事实分析暂不可用", confirmed_facts: [], narrative_discrepancies: [], risk_signals: [], resource_snapshot: { time_available: "未知", energy_level: "未知", capability_match: "未知" } };
    const commitmentOutput = parseAgentOutput(commitmentRaw) || { summary: "承诺分析暂不可用", commitment_inventory: [], conflict_map: [], breach_costs: [], reorder_recommendation: [], low_value_to_cut: [] };
    const futureOutput = parseAgentOutput(futureRaw) || { summary: "未来推演暂不可用", dominant_path: "a", dominant_reason: "分析不可用", path_a: { option: "", short_term_gains: [], long_term_costs: [], irreversible_risks: [], probability_of_regret: "medium", key_assumption: "" }, path_b: { option: "", short_term_gains: [], long_term_costs: [], irreversible_risks: [], probability_of_regret: "medium", key_assumption: "" }, path_c: { option: "", short_term_gains: [], long_term_costs: [], irreversible_risks: [], probability_of_regret: "medium", key_assumption: "" } };

    await updateAgentStatus(caseId, "reality_mirror", "done", realityOutput);
    await updateAgentStatus(caseId, "commitment_officer", "done", commitmentOutput);
    await updateAgentStatus(caseId, "future_proxy", "done", futureOutput);

    await updateAgentStatus(caseId, envoyInfo.name, "running");

    const envoySpawn = await spawnSubAgent(
      envoyInfo.agentId,
      buildEnvoyTask(
        caseData,
        envoyInfo,
        (realityOutput as { summary: string }).summary,
        (commitmentOutput as { summary: string }).summary,
        (futureOutput as { dominant_path: string }).dominant_path,
        (futureOutput as { dominant_reason: string }).dominant_reason
      ),
      envoyInfo.name
    );

    const envoyRaw = envoySpawn ? await pollSubAgentResult(envoySpawn.childSessionKey) : null;
    const envoyOutput = parseAgentOutput(envoyRaw) || { summary: "特派员分析暂不可用", scene_diagnosis: "", minimum_winning_move: "", scene_specific_risks: [], quick_wins: [], red_lines: [], verdict: "a", verdict_reason: "" };

    await updateAgentStatus(caseId, envoyInfo.name, "done", envoyOutput);

    const memo = await runGovernorSynthesisViaGateway(
      caseData,
      realityOutput,
      commitmentOutput,
      futureOutput,
      envoyOutput,
      envoyInfo
    );

    if (memo) {
      await supabase.from("decision_memos").insert({
        case_id: caseId,
        facts_archive: memo.facts_archive,
        conflict_analysis: memo.conflict_analysis,
        recommendation: memo.recommendation,
        action_orders: memo.action_orders,
      });
    }

    await supabase.from("cases").update({ status: "completed" }).eq("id", caseId);
  } catch (err) {
    console.error("Governor deliberation error:", err);
    await supabase.from("cases").update({ status: "error" }).eq("id", caseId);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { case_id } = await req.json();
    if (!case_id) {
      return new Response(JSON.stringify({ error: "case_id required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: caseData, error: caseError } = await supabase
      .from("cases")
      .select("*")
      .eq("id", case_id)
      .maybeSingle();

    if (caseError || !caseData) {
      return new Response(JSON.stringify({ error: "Case not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: commitments } = await supabase
      .from("commitments")
      .select("*")
      .eq("case_id", case_id);

    const { data: evidence } = await supabase
      .from("evidence_logs")
      .select("*")
      .eq("case_id", case_id);

    const detectedType = detectCaseType(caseData.title, caseData.description);
    const envoyInfo = getEnvoyForType(caseData.case_type !== "general" ? caseData.case_type : detectedType);

    await supabase
      .from("cases")
      .update({ status: "deliberating", case_type: detectedType })
      .eq("id", case_id);

    await supabase.from("agent_opinions").insert([
      { case_id, agent_name: "reality_mirror", agent_label: "现实副本机 / Reality Mirror", status: "pending" },
      { case_id, agent_name: "commitment_officer", agent_label: "承诺官 / Commitment Officer", status: "pending" },
      { case_id, agent_name: "future_proxy", agent_label: "未来代理人 / Future Proxy", status: "pending" },
      { case_id, agent_name: envoyInfo.name, agent_label: `${envoyInfo.labelCn} / ${envoyInfo.label}`, status: "pending" },
    ]);

    const openclawGatewayUrl = getOpenClawGatewayUrl();
    const isOpenClawAvailable = openclawGatewayUrl !== "http://localhost:18789";

    if (isOpenClawAvailable) {
      EdgeRuntime.waitUntil(
        runDeliberation(case_id, caseData, commitments || [], evidence || [], envoyInfo)
      );
    } else {
      EdgeRuntime.waitUntil(
        runFallbackDeliberation(case_id, caseData, commitments || [], evidence || [], envoyInfo)
      );
    }

    return new Response(
      JSON.stringify({ success: true, case_id, message: "Council session started", mode: isOpenClawAvailable ? "openclaw" : "fallback" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function textValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function fallbackDominantPath(
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[]
): "a" | "b" | "c" {
  const stress = textValue(caseData.stress_level, "medium");
  const optionC = textValue(caseData.option_c);

  if (stress === "high" || stress === "extreme" || commitments.length >= 3) {
    return "b";
  }

  if (optionC) {
    return "c";
  }

  return "a";
}

function buildDeterministicFallbackOutputs(
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[],
  evidence: Record<string, unknown>[],
  envoyInfo: { name: string; labelCn: string }
) {
  const title = textValue(caseData.title, "未命名议题");
  const deadline = textValue(caseData.deadline, "未设置");
  const stress = textValue(caseData.stress_level, "medium");
  const optionA = textValue(caseData.option_a, "方案 A");
  const optionB = textValue(caseData.option_b, "方案 B");
  const optionC = textValue(caseData.option_c, "方案 C");
  const dominantPath = fallbackDominantPath(caseData, commitments);
  const chosenLabel =
    dominantPath === "a" ? optionA : dominantPath === "b" ? optionB : optionC;
  const highRiskCommitments = commitments.filter(
    (item) => textValue(item.risk_level, "medium") === "high" || textValue(item.risk_level) === "critical"
  );

  const realityOutput = {
    confirmed_facts: [
      `当前议题：${title}`,
      `已登记承诺 ${commitments.length} 项`,
      `已提交证据 ${evidence.length} 条`,
      `压力等级：${stress}`,
      `决策截止时间：${deadline}`,
    ],
    narrative_discrepancies: commitments.length
      ? [
          {
            claim: "可一次性兼顾所有选项",
            reality: `当前已有 ${commitments.length} 项承诺在占用时间与注意力`,
            severity: commitments.length >= 3 ? "high" : "medium",
          },
        ]
      : [],
    risk_signals: [
      stress === "high" || stress === "extreme" ? "高压力下更容易冲动决策" : "当前压力可控，但仍需避免信息不完整时拍板",
      highRiskCommitments.length ? `存在 ${highRiskCommitments.length} 项高风险承诺需要优先规避违约` : "暂无高风险承诺阻断",
    ],
    resource_snapshot: {
      time_available: commitments.length >= 3 ? "时间较紧，需要压缩战线" : "仍有调整空间",
      energy_level: stress === "extreme" ? "能量明显透支" : stress === "high" ? "能量偏紧" : "能量尚可",
      capability_match: "可先采取低后悔、可回撤动作，再视反馈升级投入",
    },
    summary: `本地离线模式判断：当前局面的核心不是“选项不够”，而是资源与承诺约束。先选择后悔成本更低、可验证性更高的动作，更利于在不确定中推进。`,
  };

  const commitmentOutput = {
    commitment_inventory: commitments.map((item) => ({
      target: textValue(item.target_person, "未指定对象"),
      commitment: textValue(item.content, "未填写内容"),
      deadline: textValue(item.deadline, "未设置"),
      risk_if_broken: textValue(item.risk_level, "medium"),
    })),
    conflict_map: commitments.length >= 2
      ? [
          {
            commitment_a: textValue(commitments[0]?.content, "承诺 A"),
            commitment_b: textValue(commitments[1]?.content, "承诺 B"),
            conflict_type: "time",
            severity: commitments.length >= 3 ? "high" : "medium",
          },
        ]
      : [],
    breach_costs: highRiskCommitments.map((item) => ({
      commitment: textValue(item.content, "高风险承诺"),
      cost_if_broken: "可能伤害关系或信誉，并挤压后续选择空间",
      cost_level: textValue(item.risk_level, "high"),
    })),
    reorder_recommendation: [
      {
        rank: 1,
        commitment: highRiskCommitments[0]
          ? textValue(highRiskCommitments[0].content, "先稳住关键承诺")
          : "先处理最近要到期且不可回撤的事项",
        reason: "先清理高代价承诺，可以为后续决策腾出真实空间",
      },
    ],
    low_value_to_cut: ["暂停额外比较与无期限信息收集", "避免同时推进三条战线"],
    summary: `承诺官判断：先稳住违约成本最高的承诺，再推进主决策。否则即使选项正确，也可能被执行层面的资源冲突拖垮。`,
  };

  const futureOutput = {
    path_a: {
      option: optionA,
      short_term_gains: ["推进速度最快", "能尽快获得真实反馈"],
      long_term_costs: ["若信息不足，后续可能需要返工"],
      irreversible_risks: ["在高压力下直接投入可能放大判断偏差"],
      probability_of_regret: stress === "high" || stress === "extreme" ? "medium" : "low",
      key_assumption: "你能在执行过程中持续修正方向",
    },
    path_b: {
      option: optionB,
      short_term_gains: ["节奏更稳", "更容易兼顾现有承诺"],
      long_term_costs: ["推进速度略慢", "可能错过部分窗口"],
      irreversible_risks: ["如果拖延过久，会把稳妥变成停滞"],
      probability_of_regret: "low",
      key_assumption: "你愿意先收敛范围，再做下一步投入",
    },
    path_c: {
      option: optionC,
      short_term_gains: optionC ? ["保留更多机动性", "适合继续观察"] : ["暂无第三路径"],
      long_term_costs: optionC ? ["若缺乏明确触发条件，容易演变成拖延"] : ["无"],
      irreversible_risks: optionC ? ["时间被动流逝"] : ["无"],
      probability_of_regret: optionC ? "medium" : "low",
      key_assumption: optionC ? "你能为等待设置清晰止损点" : "无",
    },
    dominant_path: dominantPath,
    dominant_reason:
      dominantPath === "b"
        ? "当前资源与承诺约束较强，优先选择更稳、后悔成本更低的路径"
        : dominantPath === "c"
          ? "保留机动性更符合当前不确定性，但必须设置明确观察截止点"
          : "当前最需要尽快拿到真实反馈，先动起来更划算",
    summary: `未来代理人判断：推荐 ${dominantPath.toUpperCase()} 路径，因为它最符合当前的资源、压力与可回撤性。先做低后悔动作，比追求一次性最优更现实。`,
  };

  const envoyOutput = {
    scene_diagnosis: `${envoyInfo.labelCn}判断：现在最缺的不是观点，而是一个能在 48 小时内落地的最小推进动作。`,
    minimum_winning_move: `围绕「${chosenLabel}」先执行一个 30-60 分钟内可完成的验证动作，并记录反馈。`,
    scene_specific_risks: ["把“继续想想”误当成行动", "未先处理高代价承诺就扩大投入"],
    quick_wins: ["今天完成一次最小验证", "48 小时内根据反馈决定继续/调整/停止"],
    red_lines: ["不要同时重启所有选项", "不要在高压力下做不可逆承诺"],
    verdict: dominantPath,
    verdict_reason: "先用最小动作验证，再决定是否扩大投入，能最大程度降低本地离线模式下的信息风险。",
    summary: `特派员补充：最优动作不是继续扩展分析，而是立即做一次低成本验证，把抽象选择变成可观测结果。`,
  };

  const memo = {
    facts_archive: {
      verified_facts: realityOutput.confirmed_facts,
      key_discrepancy: realityOutput.narrative_discrepancies[0]?.reality || "暂无明显叙事偏差",
      resource_assessment: `${realityOutput.resource_snapshot.time_available}；${realityOutput.resource_snapshot.energy_level}`,
    },
    conflict_analysis: {
      primary_conflict: commitments.length
        ? "主决策推进速度与既有承诺之间的资源冲突"
        : "信息不足与快速决策之间的张力",
      commitment_conflicts: commitmentOutput.conflict_map.map((item) => `${item.commitment_a} ↔ ${item.commitment_b}`),
      internal_conflicts: ["想尽快推进，又担心做错选择", "希望兼顾所有目标，但资源有限"],
      conflict_severity:
        stress === "extreme" || commitments.length >= 3 ? "high" : commitments.length >= 1 ? "medium" : "low",
    },
    recommendation: {
      chosen_option: dominantPath,
      chosen_label: chosenLabel,
      confidence: dominantPath === "b" ? "high" : "medium",
      core_reason: futureOutput.dominant_reason,
      supporting_reasons: [
        "更符合当前资源与承诺约束",
        "可以先做低成本验证，再根据结果升级动作",
      ],
      tradeoffs_accepted: ["接受短期内不是“最全面”的方案", "接受先收敛范围再优化"],
    },
    action_orders: [
      {
        timeframe: "24h",
        action: `写下选择「${chosenLabel}」的单一成功标准与单一止损条件`,
        owner: "user",
        purpose: "避免继续泛化讨论，明确判断标准",
      },
      {
        timeframe: "24h",
        action: highRiskCommitments[0]
          ? `先确认高风险承诺：${textValue(highRiskCommitments[0].content, "关键承诺")}`
          : "清理一个会分散注意力的低价值事项",
        owner: "user",
        purpose: "先腾出真实执行空间",
      },
      {
        timeframe: "48h",
        action: `完成与「${chosenLabel}」相关的一次最小验证动作`,
        owner: "user",
        purpose: "用现实反馈替代继续空转思考",
      },
      {
        timeframe: "7d",
        action: "复盘验证结果，决定继续、调整或停止",
        owner: "user",
        purpose: "把路径选择与结果挂钩，而不是与情绪挂钩",
      },
      {
        timeframe: "7d",
        action: "更新承诺列表，删除或延期一个非关键负担",
        owner: "user",
        purpose: "防止旧承诺持续吞噬后续行动能力",
      },
    ],
  };

  return { realityOutput, commitmentOutput, futureOutput, envoyOutput, memo };
}

async function runFallbackDeliberation(
  caseId: string,
  caseData: Record<string, unknown>,
  commitments: Record<string, unknown>[],
  evidence: Record<string, unknown>[],
  envoyInfo: { agentId: string; name: string; label: string; labelCn: string }
) {
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!anthropicKey) {
    try {
      const { realityOutput, commitmentOutput, futureOutput, envoyOutput, memo } =
        buildDeterministicFallbackOutputs(caseData, commitments, evidence, envoyInfo);

      await updateAgentStatus(caseId, "reality_mirror", "running");
      await updateAgentStatus(caseId, "commitment_officer", "running");
      await updateAgentStatus(caseId, "future_proxy", "running");

      await updateAgentStatus(caseId, "reality_mirror", "done", realityOutput);
      await updateAgentStatus(caseId, "commitment_officer", "done", commitmentOutput);
      await updateAgentStatus(caseId, "future_proxy", "done", futureOutput);
      await updateAgentStatus(caseId, envoyInfo.name, "running");
      await updateAgentStatus(caseId, envoyInfo.name, "done", envoyOutput);

      await supabase.from("decision_memos").insert({
        case_id: caseId,
        facts_archive: memo.facts_archive,
        conflict_analysis: memo.conflict_analysis,
        recommendation: memo.recommendation,
        action_orders: memo.action_orders,
      });

      await supabase.from("cases").update({ status: "completed" }).eq("id", caseId);
      return;
    } catch (err) {
      console.error("Deterministic fallback deliberation error:", err);
      await supabase.from("cases").update({ status: "error" }).eq("id", caseId);
      return;
    }
  }

  const { default: Anthropic } = await import("npm:@anthropic-ai/sdk@0.36.3");
  const anthropic = new Anthropic({ apiKey: anthropicKey });

  async function callClaude(prompt: string, maxTokens = 1024): Promise<Record<string, unknown>> {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    });
    const text = (response.content[0] as { text: string }).text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  }

  try {
    await updateAgentStatus(caseId, "reality_mirror", "running");

    const [realityOutput, commitmentOutput, futureOutput] = await Promise.all([
      callClaude(buildRealityMirrorTask(caseData, commitments, evidence)),
      callClaude(buildCommitmentOfficerTask(caseData, commitments)),
      callClaude(buildFutureProxyTask(caseData)),
    ]);

    await updateAgentStatus(caseId, "reality_mirror", "done", realityOutput);
    await updateAgentStatus(caseId, "commitment_officer", "done", commitmentOutput);
    await updateAgentStatus(caseId, "future_proxy", "done", futureOutput);

    await updateAgentStatus(caseId, envoyInfo.name, "running");
    const envoyOutput = await callClaude(
      buildEnvoyTask(
        caseData,
        envoyInfo,
        (realityOutput as { summary: string }).summary,
        (commitmentOutput as { summary: string }).summary,
        (futureOutput as { dominant_path: string }).dominant_path,
        (futureOutput as { dominant_reason: string }).dominant_reason
      )
    );
    await updateAgentStatus(caseId, envoyInfo.name, "done", envoyOutput);

    const memoRaw = await callClaude(
      buildGovernorSynthesisTask(caseData, realityOutput, commitmentOutput, futureOutput, envoyOutput, envoyInfo),
      1500
    );

    await supabase.from("decision_memos").insert({
      case_id: caseId,
      facts_archive: memoRaw.facts_archive,
      conflict_analysis: memoRaw.conflict_analysis,
      recommendation: memoRaw.recommendation,
      action_orders: memoRaw.action_orders,
    });

    await supabase.from("cases").update({ status: "completed" }).eq("id", caseId);
  } catch (err) {
    console.error("Fallback deliberation error:", err);
    await supabase.from("cases").update({ status: "error" }).eq("id", caseId);
  }
}
