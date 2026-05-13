import { computeGravityScore, deriveTimeCostScore, toRecommendedMode } from "./scoring";
import type {
  CommitmentCardDemo,
  DecisionCardDemo,
  DecisionDraft,
  DecisionGateStore,
  DecisionTemplate,
  PersonalRuleDemo,
  ReviewRecordDemo,
} from "./types";

export const decisionTemplates: DecisionTemplate[] = [
  {
    type: "should_i_say_yes",
    labelZh: "我要不要答应？",
    labelEn: "Should I Say Yes?",
    shortPromptZh: "判断是否接收一个新承诺",
    shortPromptEn: "Decide whether to take on a new commitment",
    placeholderZh: "例如：同学叫我周末一起做 hackathon，但我下周有论文和 pitch，我要不要答应？",
    placeholderEn: "Example: My classmate invited me to a weekend hackathon, but I have a paper and a pitch next week. Should I say yes?",
    supplementQuestionsZh: [
      "这是谁请求你的？",
      "预计占用多少时间？",
      "如果答应，会挤压什么？",
      "拒绝的关系成本高吗？",
    ],
    supplementQuestionsEn: [
      "Who is asking?",
      "How much time will it take?",
      "What will get squeezed if you accept?",
      "What is the relationship cost of declining?",
    ],
  },
  {
    type: "what_first",
    labelZh: "我现在先做什么？",
    labelEn: "What First?",
    shortPromptZh: "在已有承诺中排优先级",
    shortPromptEn: "Prioritize within existing commitments",
    placeholderZh: "例如：今晚只有 3 小时，我是先做论文、改 pitch，还是回朋友消息？",
    placeholderEn: "Example: I only have 3 hours tonight—paper, pitch, or replying to messages first?",
    supplementQuestionsZh: [
      "你现在还有多少时间？",
      "哪个有硬 deadline？",
      "哪个拖延最久？",
      "哪个完成后收益最大？",
    ],
    supplementQuestionsEn: [
      "How much time is left?",
      "Which item has the hardest deadline?",
      "What has been delayed the longest?",
      "What unlocks the most value?",
    ],
  },
  {
    type: "cut_or_continue",
    labelZh: "这件事要不要砍？",
    labelEn: "Cut or Continue?",
    shortPromptZh: "识别沉没成本和低价值拖延",
    shortPromptEn: "Spot sunk cost and low-value drag",
    placeholderZh: "例如：这个 side project 已经拖了 6 周，我还要继续做吗？",
    placeholderEn: "Example: This side project has dragged on for 6 weeks. Should I keep going?",
    supplementQuestionsZh: [
      "这件事已持续多久？",
      "继续的收益是什么？",
      "砍掉的代价是什么？",
      "是否需要向别人交代？",
    ],
    supplementQuestionsEn: [
      "How long has this been going on?",
      "What is the upside of continuing?",
      "What is the cost of cutting it?",
      "Who needs an explanation?",
    ],
  },
  {
    type: "reply_or_delay",
    labelZh: "我该怎么回复？",
    labelEn: "Reply or Delay?",
    shortPromptZh: "生成体面的拒绝、延期或边界表达",
    shortPromptEn: "Draft a graceful decline, delay, or boundary",
    placeholderZh: "例如：导师刚催我更新，我现在回复、晚点回，还是直接说明我今天交不了？",
    placeholderEn: "Example: My advisor just followed up. Do I reply now, delay, or say I cannot deliver today?",
    supplementQuestionsZh: [
      "最晚何时必须回复？",
      "你需要表达什么边界？",
      "如果继续拖，会产生什么后果？",
      "对方最关心什么？",
    ],
    supplementQuestionsEn: [
      "When is the latest acceptable reply time?",
      "What boundary needs to be stated?",
      "What happens if you delay further?",
      "What does the other person care about most?",
    ],
  },
  {
    type: "opportunity_gate",
    labelZh: "这个机会值不值得？",
    labelEn: "Opportunity Gate",
    shortPromptZh: "判断机会价值是否值得挤压主线",
    shortPromptEn: "Judge if the upside is worth squeezing the mainline",
    placeholderZh: "例如：一个加速器希望我全职投入 8 周，这值不值得接？",
    placeholderEn: "Example: An accelerator wants me full-time for 8 weeks. Is it worth it?",
    supplementQuestionsZh: [
      "机会的主要收益是什么？",
      "是否会影响长期路径？",
      "最不可逆的后果是什么？",
      "会冲击哪些现有承诺？",
    ],
    supplementQuestionsEn: [
      "What is the core upside?",
      "Does it alter your long-term path?",
      "What is the most irreversible downside?",
      "Which current commitments get hit?",
    ],
  },
];

export const defaultStore: DecisionGateStore = {
  decisions: [],
  commitments: [],
  reviews: [],
  rules: [],
};

function makeId(prefix: string, index: number) {
  return `${prefix}-${index}`;
}

const commitmentSeeds: CommitmentCardDemo[] = [
  {
    id: makeId("commitment", 1),
    person: "导师",
    content: "论文初稿",
    deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    importance: 5,
    breachCost: "high",
    negotiability: "medium",
    estimatedTimeCostHours: 6,
    status: "at_risk",
    sourceDecisionId: null,
  },
  {
    id: makeId("commitment", 2),
    person: "创业课小组",
    content: "Pitch demo",
    deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    importance: 4,
    breachCost: "high",
    negotiability: "medium",
    estimatedTimeCostHours: 4,
    status: "at_risk",
    sourceDecisionId: null,
  },
  {
    id: makeId("commitment", 3),
    person: "研究组",
    content: "周五组会",
    deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString(),
    importance: 4,
    breachCost: "medium",
    negotiability: "low",
    estimatedTimeCostHours: 2,
    status: "active",
    sourceDecisionId: null,
  },
];

const decisionSeedDraft: DecisionDraft = {
  type: "should_i_say_yes",
  rawInput: "同学邀请我周末参加 hackathon，但我这周还有论文和 pitch，要不要答应？",
  title: "要不要参加周末 hackathon？",
  requester: "同学",
  deadline: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
  estimatedTimeCostHours: 10,
  affectedCommitmentIds: commitmentSeeds.map((item) => item.id),
  reversibilityScore: 6,
  commitmentImpactScore: 8,
  opportunityCostScore: 7,
  relationshipCostScore: 5,
  patternRiskScore: 8,
  deadlinePressureScore: 7,
};

const seedGravity = computeGravityScore(decisionSeedDraft);
const seedTimeCost = deriveTimeCostScore(decisionSeedDraft.estimatedTimeCostHours);

const decisionSeeds: DecisionCardDemo[] = [
  {
    id: makeId("decision", 1),
    type: decisionSeedDraft.type,
    title: decisionSeedDraft.title,
    rawInput: decisionSeedDraft.rawInput,
    requester: decisionSeedDraft.requester,
    deadline: decisionSeedDraft.deadline,
    estimatedTimeCostHours: decisionSeedDraft.estimatedTimeCostHours,
    affectedCommitmentIds: decisionSeedDraft.affectedCommitmentIds,
    reversibilityScore: decisionSeedDraft.reversibilityScore,
    commitmentImpactScore: decisionSeedDraft.commitmentImpactScore,
    timeCostScore: seedTimeCost,
    opportunityCostScore: decisionSeedDraft.opportunityCostScore,
    relationshipCostScore: decisionSeedDraft.relationshipCostScore,
    patternRiskScore: decisionSeedDraft.patternRiskScore,
    deadlinePressureScore: decisionSeedDraft.deadlinePressureScore,
    gravityScore: seedGravity,
    recommendedMode: toRecommendedMode(seedGravity),
    verdict: "条件式答应",
    reasons: [
      "你本周已有三个硬承诺，主线交付已经偏满。",
      "这个机会有价值，但不能继续挤压论文和 pitch。",
      "更优做法是低承诺参与，而不是 full-time 接受。",
    ],
    allowedActions: [
      "周五前帮对方 review 一次 idea。",
      "最多参加 1 小时讨论。",
    ],
    forbiddenActions: [
      "不要承诺整个周末参与。",
      "不要接 owner 角色。",
    ],
    nextStep: "今晚前发出边界式回复；如果对方需要你 full-time 参与，就升级完整议会。",
    replyMessage:
      "我对这个方向感兴趣，但这周论文和 pitch deadline 比较重，不能 full-time 参加。我可以周五前帮你看一次 idea 和技术路线，但这次不适合承担核心开发。",
    status: "ready",
    reviewAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    realitySnapshot: {
      availableTimeTodayHours: 3.5,
      weeklyHardCommitments: ["论文初稿", "Pitch demo", "周五组会"],
      delayedItems: ["Pitch demo ×2"],
      commitmentLoad: "high",
      observedPattern: "最近两周多次临时答应新项目，挤压深度工作。",
      behaviorGap: "口头上说要优先主线任务，但过去 7 天把高注意力时间切给了新机会。",
    },
    actionLog: [],
  },
];

const reviewSeeds: ReviewRecordDemo[] = [
  {
    id: makeId("review", 1),
    decisionId: decisionSeeds[0].id,
    title: "3 天后检查这次边界回复是否保护了论文时间",
    dueAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    actualChoice: "条件式参与",
    lesson: "当本周已有 2 个硬 deadline 时，新机会默认只允许低承诺参与。",
    resultType: "need_rule_update",
    suggestedRuleTitle: "本周已有 2 个硬 deadline 时，新机会默认不 full-time 接受。",
    completed: false,
  },
];

const ruleSeeds: PersonalRuleDemo[] = [
  {
    id: makeId("rule", 1),
    title: "Deadline 前 48 小时不接受高时间成本新机会",
    condition: "hard_deadline_within_48h && new_opportunity_time_cost > 1h",
    defaultAction: "decline_or_conditional_yes",
    strength: "strong_warning",
    source: "来自 4 次类似复盘中的重复模式",
    active: true,
  },
];

export function createInitialStore(): DecisionGateStore {
  return {
    decisions: decisionSeeds,
    commitments: commitmentSeeds,
    reviews: reviewSeeds,
    rules: ruleSeeds,
  };
}
