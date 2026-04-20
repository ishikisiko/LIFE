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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const {
      title,
      description,
      option_a,
      option_b,
      option_c,
      deadline,
      case_type,
      stress_level,
      recent_behavior,
      commitments,
      evidence_texts,
      session_token,
      user_id,
    } = body;

    if (!title || !description || !option_a || !option_b) {
      return new Response(
        JSON.stringify({ error: "title, description, option_a, option_b are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: caseRecord, error: caseError } = await supabase
      .from("cases")
      .insert({
        title,
        description,
        option_a,
        option_b: option_b || "",
        option_c: option_c || "",
        deadline: deadline || null,
        case_type: case_type || "general",
        stress_level: stress_level || "medium",
        recent_behavior: recent_behavior || "",
        session_token: session_token || null,
        user_id: user_id || null,
        status: "submitted",
      })
      .select()
      .single();

    if (caseError || !caseRecord) {
      console.error("Case insert error:", caseError);
      return new Response(
        JSON.stringify({ error: "Failed to create case" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const caseId = caseRecord.id;

    if (commitments && commitments.length > 0) {
      const commitmentRows = commitments.map((c: Record<string, string>) => ({
        case_id: caseId,
        user_id: user_id || null,
        target_person: c.target_person || "",
        content: c.content || "",
        deadline: c.deadline || null,
        risk_level: c.risk_level || "medium",
        status: "active",
      }));
      await supabase.from("commitments").insert(commitmentRows);
    }

    if (evidence_texts && evidence_texts.length > 0) {
      const evidenceRows = evidence_texts.map((text: string) => ({
        case_id: caseId,
        source_type: "text",
        content: text,
      }));
      await supabase.from("evidence_logs").insert(evidenceRows);
    }

    const governorUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/council-governor`;
    EdgeRuntime.waitUntil(
      fetch(governorUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({ case_id: caseId }),
      })
    );

    return new Response(
      JSON.stringify({ success: true, case_id: caseId }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("submit-case error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
