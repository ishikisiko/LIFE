import type { DeliberationScreenData } from "./types";
import type { Lang } from "../../lib/i18n";

const zhMockDeliberationData: DeliberationScreenData = {
  phase: "locked",
  lockedMaterialCount: 6,
  seatProgress: { done: 0, total: 4 },
  caseCore: {
    title: "要不要投入未来 3 周做这个创业项目？",
    coreConflict: "增长机会 vs. 已有承诺与执行容量",
    impactScope: "波及导师关系、在学进度、两个团队伙伴的信任",
    directionHint: "当前推演倾向 B 路径：有条件推进",
    currentFocus: [
      "你想赌增长，但尚未处理已有承诺与执行容量",
      "现有 3 项活跃承诺与新项目存在时间重叠冲突",
      "90 天后的信任结构取决于你如何退出当前安排",
    ],
  },
  seats: [
    {
      id: "reality",
      title: "现实副本机",
      subtitle: "核对事实底座，不做安慰",
      status: "idle",
      highlight: "本周可用执行时段：14h。现有承诺占用：22h。缺口 8h 未解决。",
      insights: [
        { id: "r1", text: "本周已确认承诺：3 项，截止时间均在 7 天内" },
        { id: "r2", text: "过去 30 天内已启动未完成项目：2 个" },
        { id: "r3", text: "当前精力评估：中低，未达历史最优状态" },
        { id: "r4", text: "新项目所需最低投入：每周 18-22 小时，连续 3 周" },
      ],
      footer: "以上为已核实信息，不含预测成分",
    },
    {
      id: "commitment",
      title: "承诺官",
      subtitle: "清算代价，不提供安慰方案",
      status: "idle",
      highlight: "这不是新增一件事，而是重排当前秩序。你不是在选择「想不想做」，而是在选择「愿不愿付代价」。",
      insights: [
        { id: "c1", text: "冲突等级：高危 — 与导师协议存在直接时间重叠" },
        { id: "c2", text: "信誉代价：若中途退出新项目，将影响两名团队成员对你的判断" },
        { id: "c3", text: "精力挤压：同时承载 4+ 活跃任务的历史完成率：31%" },
        { id: "c4", text: "时间代价：3 周占用将推迟当前论文进度约 2-3 周" },
      ],
      footer: "承诺官不建议，只清算",
    },
    {
      id: "future",
      title: "未来代理人",
      subtitle: "评估 90 天后的后果结构",
      status: "idle",
      highlight: "未来的你不会因为你开始得晚而责怪你，但会因为你再次启动过多而失去信任。",
      insights: [
        { id: "f1", text: "路径 A：全力投入 → 短期兴奋，但 60 天内大概率出现系统性疲劳" },
        { id: "f2", text: "路径 B：有条件推进 → 需先解除 1 项现有承诺，方可维持结构" },
        { id: "f3", text: "路径 C：推迟 → 窗口期损失可接受，关系结构最稳定" },
        { id: "f4", text: "长期信任核心变量：你对已有人的退出方式，不是你选哪条路" },
      ],
      footer: "当前推演路径倾向 B，置信度：中",
    },
    {
      id: "delegate",
      title: "项目风险专员",
      subtitle: "临时特派 · 外部函件",
      status: "idle",
      highlight: "本项目的最小可行退出条件尚未定义。进入前须明确：如何离开，而不是是否进入。",
      insights: [
        { id: "d1", text: "项目无明确里程碑节点，存在边界蔓延风险" },
        { id: "d2", text: "团队结构：创始人驱动，依赖你的单点输入，替代成本高" },
        { id: "d3", text: "建议先行动作：要求对方提供 3 周交付物清单再做决定" },
      ],
      footer: "派遣方：战略评估室 · 本函件不代表常驻席位意见",
    },
  ],
};

const enMockDeliberationData: DeliberationScreenData = {
  phase: "locked",
  lockedMaterialCount: 6,
  seatProgress: { done: 0, total: 4 },
  caseCore: {
    title: "Should I spend the next 3 weeks on this startup project?",
    coreConflict: "Growth opportunity vs. existing commitments and execution capacity",
    impactScope: "Affects advisor trust, academic progress, and two teammates",
    directionHint: "Current simulation leans toward Path B: proceed conditionally",
    currentFocus: [
      "You want the upside, but your current commitments and capacity are still unresolved",
      "Three active commitments overlap directly with the new project timeline",
      "The 90-day trust outcome depends on how you exit current obligations",
    ],
  },
  seats: [
    {
      id: "reality",
      title: "Reality Mirror",
      subtitle: "Verify the factual base, not your preferred story",
      status: "idle",
      highlight: "Available execution time this week: 14h. Existing commitments consume: 22h. The 8h gap is unresolved.",
      insights: [
        { id: "r1", text: "Confirmed commitments this week: 3, all due within 7 days" },
        { id: "r2", text: "Projects started but unfinished in the last 30 days: 2" },
        { id: "r3", text: "Current energy assessment: medium-low, below your historical peak" },
        { id: "r4", text: "Minimum required effort for the new project: 18–22 hours/week for 3 weeks" },
      ],
      footer: "Verified facts only. No forecasting included.",
    },
    {
      id: "commitment",
      title: "Commitment Officer",
      subtitle: "Prices the trade-offs. No comforting answers.",
      status: "idle",
      highlight: "This is not one more task. It is a reorder of the current system. You are not choosing whether you want it — you are choosing whether you accept the cost.",
      insights: [
        { id: "c1", text: "Conflict level: high risk — direct overlap with advisor obligations" },
        { id: "c2", text: "Reputation cost: exiting mid-way will reshape how two teammates trust you" },
        { id: "c3", text: "Energy compression: historical completion rate with 4+ active tracks is 31%" },
        { id: "c4", text: "Time cost: 3 weeks here likely delays thesis progress by 2–3 weeks" },
      ],
      footer: "The Commitment Officer does not advise. It only prices the cost.",
    },
    {
      id: "future",
      title: "Future Proxy",
      subtitle: "Assesses the 90-day consequence structure",
      status: "idle",
      highlight: "Your future self will not blame you for starting late. It will remember that you started too many things again.",
      insights: [
        { id: "f1", text: "Path A: full commitment → short-term excitement, high chance of systemic fatigue within 60 days" },
        { id: "f2", text: "Path B: conditional advance → viable only if at least one existing commitment is cleared first" },
        { id: "f3", text: "Path C: delay → acceptable window loss, strongest relationship stability" },
        { id: "f4", text: "Long-term trust depends more on how you exit current obligations than on which option you pick" },
      ],
      footer: "Current simulated preference: Path B, confidence: medium",
    },
    {
      id: "delegate",
      title: "Project Risk Envoy",
      subtitle: "Temporary dispatch · external memo",
      status: "idle",
      highlight: "The minimum viable exit condition for this project is still undefined. Before entering, define how you leave, not just whether you join.",
      insights: [
        { id: "d1", text: "The project lacks clear milestones, so scope drift risk is high" },
        { id: "d2", text: "Team structure is founder-driven and depends heavily on your single-threaded input" },
        { id: "d3", text: "Suggested first move: ask for a concrete 3-week deliverables list before deciding" },
      ],
      footer: "Dispatched by Strategic Review. This memo is not a permanent-seat verdict.",
    },
  ],
};

export function getMockDeliberationData(lang: Lang): DeliberationScreenData {
  return lang === "zh" ? zhMockDeliberationData : enMockDeliberationData;
}

export const PHASE_SEQUENCE: Array<import("./types").DeliberationPhase> = [
  "locked",
  "facts",
  "conflicts",
  "forecast",
  "merge",
  "ready",
];

export const PHASE_DURATIONS: Record<import("./types").DeliberationPhase, number> = {
  locked: 2200,
  facts: 3800,
  conflicts: 3600,
  forecast: 3400,
  merge: 2800,
  ready: 0,
};
