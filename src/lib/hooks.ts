import { useEffect, useState, useCallback } from "react";
import { supabase, supabaseAnonKey, supabaseUrl } from "./supabase";
import type { Case, AgentOpinion, DecisionMemo } from "./types";

export interface CaseWithMemo extends Case {
  memo: DecisionMemo | null;
}

export function useCases() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getSessionToken();

    async function fetchCases() {
      setLoading(true);
      const { data } = await supabase
        .from("cases")
        .select("*")
        .eq("session_token", token)
        .order("created_at", { ascending: false });
      setCases((data as Case[]) || []);
      setLoading(false);
    }

    fetchCases();

    const channel = supabase
      .channel("cases_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "cases" }, () => {
        fetchCases();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { cases, loading };
}

export function useCasesWithMemos() {
  const [cases, setCases] = useState<CaseWithMemo[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCases = useCallback(async () => {
    const token = getSessionToken();
    setLoading(true);
    const { data: casesData } = await supabase
      .from("cases")
      .select("*")
      .eq("session_token", token)
      .order("created_at", { ascending: false });

    if (!casesData?.length) {
      setCases([]);
      setLoading(false);
      return;
    }

    const caseIds = casesData.map((c: Case) => c.id);
    const { data: memosData } = await supabase
      .from("decision_memos")
      .select("*")
      .in("case_id", caseIds);

    const memoMap = new Map<string, DecisionMemo>();
    (memosData || []).forEach((m: DecisionMemo) => memoMap.set(m.case_id, m));

    setCases(casesData.map((c: Case) => ({ ...c, memo: memoMap.get(c.id) || null })));
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCases();

    const channel = supabase
      .channel("cases_with_memos_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "cases" }, fetchCases)
      .on("postgres_changes", { event: "*", schema: "public", table: "decision_memos" }, fetchCases)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchCases]);

  return { cases, loading };
}

export function useCouncil(caseId: string | null) {
  const [councilCase, setCouncilCase] = useState<Case | null>(null);
  const [agents, setAgents] = useState<AgentOpinion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!caseId) return;

    const [{ data: caseData }, { data: agentData }] = await Promise.all([
      supabase.from("cases").select("*").eq("id", caseId).maybeSingle(),
      supabase.from("agent_opinions").select("*").eq("case_id", caseId).order("created_at"),
    ]);

    if (caseData) setCouncilCase(caseData as Case);
    setAgents((agentData as AgentOpinion[]) || []);
    setLoading(false);
  }, [caseId]);

  useEffect(() => {
    if (!caseId) return;
    fetchData();

    const caseChannel = supabase
      .channel(`case_${caseId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "cases", filter: `id=eq.${caseId}` }, (payload) => {
        setCouncilCase(payload.new as Case);
      })
      .subscribe();

    const agentChannel = supabase
      .channel(`agents_${caseId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "agent_opinions", filter: `case_id=eq.${caseId}` }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(caseChannel);
      supabase.removeChannel(agentChannel);
    };
  }, [caseId, fetchData]);

  return { councilCase, agents, loading };
}

export function useDecisionMemo(caseId: string | null) {
  const [memo, setMemo] = useState<DecisionMemo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!caseId) return;
    const activeCaseId = caseId;

    async function fetchMemo() {
      const { data } = await supabase
        .from("decision_memos")
        .select("*")
        .eq("case_id", activeCaseId)
        .maybeSingle();
      setMemo(data as DecisionMemo | null);
      setLoading(false);
    }

    fetchMemo();

    const channel = supabase
      .channel(`memo_${activeCaseId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "decision_memos", filter: `case_id=eq.${activeCaseId}` }, (payload) => {
        setMemo(payload.new as DecisionMemo);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [caseId]);

  return { memo, loading };
}

function createSessionToken(): string {
  const cryptoApi = globalThis.crypto;

  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  if (typeof cryptoApi?.getRandomValues === "function") {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
  }

  return `session-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getSessionToken(): string {
  const key = "life_council_session";
  let token = localStorage.getItem(key);
  if (!token) {
    token = createSessionToken();
    localStorage.setItem(key, token);
  }
  return token;
}

export async function submitCase(formData: import("./types").CaseFormData): Promise<string> {
  const token = getSessionToken();

  const response = await fetch(`${supabaseUrl}/functions/v1/submit-case`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
    body: JSON.stringify({
      ...formData,
      session_token: token,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.case_id) {
    throw new Error(data.error || "Failed to submit case");
  }
  return data.case_id;
}
