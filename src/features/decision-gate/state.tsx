/* eslint-disable react-refresh/only-export-components */
import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { computeGravityScore, deriveTimeCostScore, toRecommendedMode } from "./scoring";
import { createInitialStore, decisionTemplates } from "./mockData";
import type {
  CommitmentCardDemo,
  DecisionCardDemo,
  DecisionDraft,
  DecisionGateStore,
  DecisionType,
  PersonalRuleDemo,
  ReviewRecordDemo,
  ReviewResultType,
} from "./types";

const STORAGE_KEY = "life-decision-gate-demo-store";

interface DecisionGateContextValue extends DecisionGateStore {
  templates: typeof decisionTemplates;
  createDraft: (type: DecisionType, rawInput: string) => DecisionDraft;
  createDecision: (draft: DecisionDraft) => string;
  addCommitmentFromDecision: (decisionId: string) => void;
  scheduleReview: (decisionId: string) => void;
  markDecisionRejected: (decisionId: string) => void;
  markDecisionUpgraded: (decisionId: string) => void;
  updateCommitmentStatus: (commitmentId: string, status: CommitmentCardDemo["status"]) => void;
  completeReview: (reviewId: string, resultType: ReviewResultType) => void;
  acceptSuggestedRule: (reviewId: string) => void;
  toggleRule: (ruleId: string) => void;
}

const DecisionGateContext = createContext<DecisionGateContextValue | null>(null);

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
}

function loadInitialState(): DecisionGateStore {
  if (typeof window === "undefined") return createInitialStore();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DecisionGateStore;
  } catch {
    // ignore corrupted local state
  }

  return createInitialStore();
}

function resolveVerdict(draft: DecisionDraft, score: number) {
  if (draft.type === "should_i_say_yes") {
    const shouldEscalate = score >= 8;

    return {
      verdict: shouldEscalate ? "先别答应，升级完整议会" : "条件式答应",
      reasons: [
        "你本周已有多个硬承诺，主线交付不能再被新的周末承诺切碎。",
        `这件事预计再吃掉 ${draft.estimatedTimeCostHours} 小时，已经接近你本周可支配高注意力预算。`,
        shouldEscalate
          ? "重力已经进入高区，不能只靠一句快答，最好升级完整议会。"
          : "保留低承诺参与空间，比直接 full-time 接受更稳。",
      ],
      allowedActions: [
        "周五前帮对方 review 一次 idea。",
        "最多参加 1 小时讨论。",
      ],
      forbiddenActions: [
        "不要承诺整个周末参与。",
        "不要接 owner 角色。",
      ],
      nextStep: shouldEscalate
        ? "今晚先发一条边界回复，并把这件事升级到完整议会。"
        : "今晚先发出边界式回复，只保留低承诺参与。",
      replyMessage:
        "我对这个方向感兴趣，但这周论文和 pitch deadline 比较重，不能 full-time 参加。我可以周五前帮你看一次 idea 和技术路线，但这次不适合承担核心开发。",
    };
  }

  const baseReason =
    draft.type === "what_first"
      ? "先做硬 deadline 且最能解除压力的事项。"
      : draft.type === "cut_or_continue"
        ? "继续投入的边际收益已经低于你当前主线任务。"
        : draft.type === "reply_or_delay"
          ? "越晚回复，关系成本和解释成本都会继续上升。"
          : draft.type === "opportunity_gate"
            ? "这是高机会价值问题，但已经开始冲击现有主线。"
            : "当前承诺负荷已经偏高，新请求不能无边界地进入。";

  const verdict =
    draft.type === "what_first"
      ? "先做最硬 deadline 的主线任务，再处理次级事项。"
      : draft.type === "cut_or_continue"
        ? score >= 7
          ? "建议降级或砍掉这件事，把时间还给主线。"
          : "继续，但必须缩小范围并设退出条件。"
        : draft.type === "reply_or_delay"
          ? "今天就回，但只给边界，不给空头承诺。"
          : draft.type === "opportunity_gate"
            ? score >= 8
              ? "这个机会已经重到需要升级完整议会。"
              : "先保留机会，但不要立刻投入全部资源。"
            : score >= 8
              ? "不要直接答应，先升级完整议会审议。"
              : "不要 full-time 答应，建议条件式参与。";

  return {
    verdict,
    reasons: [
      baseReason,
      `当前估计会占用 ${draft.estimatedTimeCostHours} 小时，已经接近本周高注意力预算。`,
      score >= 8
        ? "分数已进入高重力区间，不适合只靠一句快答。"
        : "条件式动作能保留弹性，同时防止继续过度承诺。",
    ],
    allowedActions:
      draft.type === "what_first"
        ? ["先做最硬 deadline 任务 90 分钟。", "把次优先事项明确延后到今晚或明天。"]
        : ["先给一个边界式回复。", "只承诺低成本、可退出的参与方式。"],
    forbiddenActions:
      draft.type === "cut_or_continue"
        ? ["不要继续扩大投入范围。", "不要因为沉没成本继续拖主线。"]
        : ["不要给 full-time 或无限责任承诺。", "不要在没有退出条件时点头。"],
    nextStep:
      draft.type === "reply_or_delay"
        ? "15 分钟内发出一条边界清晰的回复。"
        : draft.type === "what_first"
          ? "现在就开始一个 90 分钟主线专注块。"
          : "今天内把边界式决定发出去，并给自己留一个复查点。",
    replyMessage:
      draft.type === "reply_or_delay"
        ? "我已经看到这件事了，今天会给你一个明确更新时间。现在先不做额外承诺，但我会在今晚前回复你。"
        : "我对这件事有兴趣，但这周现有交付比较重，不能无边界投入。我可以先以低承诺方式参与一小步，再根据主线进度决定是否继续。",
  };
}

export function DecisionGateProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<DecisionGateStore>(loadInitialState);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  const value = useMemo<DecisionGateContextValue>(() => ({
    ...store,
    templates: decisionTemplates,
    createDraft(type, rawInput) {
      const matchingCommitments = store.commitments.slice(0, 3).map((item) => item.id);
      const firstSentence = rawInput.split(/[。.!?？]/).find(Boolean)?.trim() || rawInput.trim();
      const requester =
        type === "what_first"
          ? "自己"
          : rawInput.includes("同学") || rawInput.toLowerCase().includes("classmate")
            ? "同学"
            : rawInput.includes("导师") || rawInput.toLowerCase().includes("advisor")
              ? "导师"
              : "相关方";

      return {
        type,
        rawInput,
        title: firstSentence || decisionTemplates.find((item) => item.type === type)?.labelZh || "新的小决策",
        requester,
        deadline: new Date(Date.now() + (type === "should_i_say_yes" ? 18 : 24) * 60 * 60 * 1000).toISOString(),
        estimatedTimeCostHours:
          type === "what_first"
            ? 3
            : type === "opportunity_gate"
              ? 8
              : type === "should_i_say_yes"
                ? 10
                : 2,
        affectedCommitmentIds: matchingCommitments,
        reversibilityScore: type === "opportunity_gate" ? 8 : 5,
        commitmentImpactScore: matchingCommitments.length > 2 ? 8 : matchingCommitments.length > 1 ? 7 : 5,
        opportunityCostScore: type === "what_first" ? 8 : 6,
        relationshipCostScore: type === "reply_or_delay" ? 7 : 5,
        patternRiskScore: type === "should_i_say_yes" ? 8 : 5,
        deadlinePressureScore: type === "reply_or_delay" ? 8 : type === "should_i_say_yes" ? 7 : 6,
      };
    },
    createDecision(draft) {
      const gravityScore = computeGravityScore(draft);
      const recommendedMode = toRecommendedMode(gravityScore);
      const timeCostScore = deriveTimeCostScore(draft.estimatedTimeCostHours);
      const generated = resolveVerdict(draft, gravityScore);
      const id = makeId("decision");

      const decision: DecisionCardDemo = {
        id,
        type: draft.type,
        title: draft.title,
        rawInput: draft.rawInput,
        requester: draft.requester,
        deadline: draft.deadline,
        estimatedTimeCostHours: draft.estimatedTimeCostHours,
        affectedCommitmentIds: draft.affectedCommitmentIds,
        reversibilityScore: draft.reversibilityScore,
        commitmentImpactScore: draft.commitmentImpactScore,
        timeCostScore,
        opportunityCostScore: draft.opportunityCostScore,
        relationshipCostScore: draft.relationshipCostScore,
        patternRiskScore: draft.patternRiskScore,
        deadlinePressureScore: draft.deadlinePressureScore,
        gravityScore,
        recommendedMode,
        verdict: generated.verdict,
        reasons: generated.reasons,
        allowedActions: generated.allowedActions,
        forbiddenActions: generated.forbiddenActions,
        nextStep: generated.nextStep,
        replyMessage: generated.replyMessage,
        status: "ready",
        reviewAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        realitySnapshot: {
          availableTimeTodayHours: Math.max(1.5, 6 - draft.estimatedTimeCostHours / 4),
          weeklyHardCommitments: store.commitments.slice(0, 3).map((item) => item.content),
          delayedItems: store.commitments.filter((item) => item.status === "at_risk").map((item) => item.content),
          commitmentLoad: store.commitments.length >= 3 ? "high" : store.commitments.length === 2 ? "medium" : "low",
          observedPattern:
            draft.type === "should_i_say_yes"
              ? "你在硬 deadline 周更容易为新机会留出过多时间。"
              : "你的注意力分配容易被次级事项拉走。",
          behaviorGap: "叙事上想保护主线，但最近的时间块仍然被临时请求切走。",
        },
        actionLog: [],
      };

      setStore((current) => ({ ...current, decisions: [decision, ...current.decisions] }));
      return id;
    },
    addCommitmentFromDecision(decisionId) {
      setStore((current) => {
        const decision = current.decisions.find((item) => item.id === decisionId);
        if (!decision) return current;

        const commitment: CommitmentCardDemo = {
          id: makeId("commitment"),
          person: decision.requester || "相关方",
          content: `${decision.title}（有限承诺版）`,
          deadline: decision.deadline,
          importance: decision.gravityScore >= 7 ? 4 : 3,
          breachCost: decision.gravityScore >= 7 ? "high" : "medium",
          negotiability: "medium",
          estimatedTimeCostHours: Math.max(1, Math.round(decision.estimatedTimeCostHours / 2)),
          status: "active",
          sourceDecisionId: decisionId,
        };

        return {
          ...current,
          commitments: [commitment, ...current.commitments],
          decisions: current.decisions.map((item) =>
            item.id === decisionId
              ? { ...item, status: "acted", actionLog: [...item.actionLog, "创建了一条有限承诺"] }
              : item
          ),
        };
      });
    },
    scheduleReview(decisionId) {
      setStore((current) => {
        const decision = current.decisions.find((item) => item.id === decisionId);
        if (!decision) return current;
        const alreadyExists = current.reviews.some((item) => item.decisionId === decisionId);
        if (alreadyExists) return current;

        const review: ReviewRecordDemo = {
          id: makeId("review"),
          decisionId,
          title: `复查：${decision.title}`,
          dueAt: decision.reviewAt || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          actualChoice: decision.verdict,
          lesson: "这次 demo 复盘会检查边界是否保护了主线任务。",
          resultType: "need_rule_update",
          suggestedRuleTitle: "当本周已有 2 个硬 deadline 时，新机会默认只允许低承诺参与。",
          completed: false,
        };

        return {
          ...current,
          reviews: [review, ...current.reviews],
          decisions: current.decisions.map((item) =>
            item.id === decisionId
              ? { ...item, actionLog: [...item.actionLog, "设置了一次 3 天后的复查"] }
              : item
          ),
        };
      });
    },
    markDecisionRejected(decisionId) {
      setStore((current) => ({
        ...current,
        decisions: current.decisions.map((item) =>
          item.id === decisionId
            ? { ...item, status: "rejected", actionLog: [...item.actionLog, "已在 demo 中标记为拒绝"] }
            : item
        ),
      }));
    },
    markDecisionUpgraded(decisionId) {
      setStore((current) => ({
        ...current,
        decisions: current.decisions.map((item) =>
          item.id === decisionId
            ? { ...item, status: "upgraded", actionLog: [...item.actionLog, "从 demo 页面跳转到完整议会入口"] }
            : item
        ),
      }));
    },
    updateCommitmentStatus(commitmentId, status) {
      setStore((current) => ({
        ...current,
        commitments: current.commitments.map((item) =>
          item.id === commitmentId ? { ...item, status } : item
        ),
      }));
    },
    completeReview(reviewId, resultType) {
      setStore((current) => ({
        ...current,
        reviews: current.reviews.map((item) =>
          item.id === reviewId ? { ...item, completed: true, resultType } : item
        ),
      }));
    },
    acceptSuggestedRule(reviewId) {
      setStore((current) => {
        const review = current.reviews.find((item) => item.id === reviewId);
        if (!review) return current;

        const existing = current.rules.some((item) => item.title === review.suggestedRuleTitle);
        if (existing) return current;

        const rule: PersonalRuleDemo = {
          id: makeId("rule"),
          title: review.suggestedRuleTitle,
          condition: "weekly_hard_deadlines >= 2",
          defaultAction: "conditional_yes_only",
          strength: "strong_warning",
          source: `来自复盘：${review.title}`,
          active: true,
        };

        return {
          ...current,
          rules: [rule, ...current.rules],
          reviews: current.reviews.map((item) =>
            item.id === reviewId ? { ...item, completed: true, resultType: "need_rule_update" } : item
          ),
        };
      });
    },
    toggleRule(ruleId) {
      setStore((current) => ({
        ...current,
        rules: current.rules.map((item) =>
          item.id === ruleId ? { ...item, active: !item.active } : item
        ),
      }));
    },
  }), [store]);

  return <DecisionGateContext.Provider value={value}>{children}</DecisionGateContext.Provider>;
}

export function useDecisionGate() {
  const context = useContext(DecisionGateContext);
  if (!context) {
    throw new Error("useDecisionGate must be used inside DecisionGateProvider");
  }
  return context;
}
