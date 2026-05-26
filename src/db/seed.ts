import { v4 as uuidv4 } from "uuid";
import { db } from "./index";
import type {
  Subject,
  Chapter,
  KnowledgePoint,
  Mistake,
  Achievement,
  ReviewRecord,
  SolutionStep,
} from "@/types";

const subjects: Subject[] = [
  { id: "subj-chinese", name: "语文", color: "#E53E3E", icon: "BookOpen" },
  { id: "subj-math", name: "数学", color: "#3182CE", icon: "Calculator" },
  { id: "subj-english", name: "英语", color: "#38A169", icon: "Globe" },
  { id: "subj-physics", name: "物理", color: "#D69E2E", icon: "Zap" },
  { id: "subj-chemistry", name: "化学", color: "#805AD5", icon: "FlaskConical" },
  { id: "subj-biology", name: "生物", color: "#DD6B20", icon: "Leaf" },
  { id: "subj-history", name: "历史", color: "#E53E3E", icon: "Clock" },
  { id: "subj-geography", name: "地理", color: "#319795", icon: "Map" },
  { id: "subj-politics", name: "政治", color: "#2D3748", icon: "Scale" },
];

const chapters: Chapter[] = [
  { id: "chap-math-1", subjectId: "subj-math", name: "有理数", order: 1 },
  { id: "chap-math-2", subjectId: "subj-math", name: "整式的加减", order: 2 },
  { id: "chap-math-3", subjectId: "subj-math", name: "一元一次方程", order: 3 },
  { id: "chap-math-4", subjectId: "subj-math", name: "几何图形初步", order: 4 },
  { id: "chap-math-5", subjectId: "subj-math", name: "二元一次方程组", order: 5 },

  { id: "chap-physics-1", subjectId: "subj-physics", name: "声现象", order: 1 },
  { id: "chap-physics-2", subjectId: "subj-physics", name: "光现象", order: 2 },
  { id: "chap-physics-3", subjectId: "subj-physics", name: "透镜及其应用", order: 3 },
  { id: "chap-physics-4", subjectId: "subj-physics", name: "物态变化", order: 4 },

  { id: "chap-english-1", subjectId: "subj-english", name: "一般现在时", order: 1 },
  { id: "chap-english-2", subjectId: "subj-english", name: "一般过去时", order: 2 },
  { id: "chap-english-3", subjectId: "subj-english", name: "现在进行时", order: 3 },
  { id: "chap-english-4", subjectId: "subj-english", name: "阅读理解", order: 4 },

  { id: "chap-chinese-1", subjectId: "subj-chinese", name: "古诗文阅读", order: 1 },
  { id: "chap-chinese-2", subjectId: "subj-chinese", name: "现代文阅读", order: 2 },
  { id: "chap-chinese-3", subjectId: "subj-chinese", name: "作文", order: 3 },

  { id: "chap-chemistry-1", subjectId: "subj-chemistry", name: "走进化学实验室", order: 1 },
  { id: "chap-chemistry-2", subjectId: "subj-chemistry", name: "空气", order: 2 },
  { id: "chap-chemistry-3", subjectId: "subj-chemistry", name: "物质构成的奥秘", order: 3 },

  { id: "chap-biology-1", subjectId: "subj-biology", name: "认识生物", order: 1 },
  { id: "chap-biology-2", subjectId: "subj-biology", name: "了解生物圈", order: 2 },
  { id: "chap-biology-3", subjectId: "subj-biology", name: "细胞是生命活动的基本单位", order: 3 },

  { id: "chap-history-1", subjectId: "subj-history", name: "中国早期人类的代表", order: 1 },
  { id: "chap-history-2", subjectId: "subj-history", name: "夏商周时期", order: 2 },
  { id: "chap-history-3", subjectId: "subj-history", name: "秦汉时期", order: 3 },

  { id: "chap-geography-1", subjectId: "subj-geography", name: "地球和地球仪", order: 1 },
  { id: "chap-geography-2", subjectId: "subj-geography", name: "地图的阅读", order: 2 },
  { id: "chap-geography-3", subjectId: "subj-geography", name: "大洲和大洋", order: 3 },

  { id: "chap-politics-1", subjectId: "subj-politics", name: "中学时代", order: 1 },
  { id: "chap-politics-2", subjectId: "subj-politics", name: "学习新天地", order: 2 },
  { id: "chap-politics-3", subjectId: "subj-politics", name: "发现自己", order: 3 },
];

const knowledgePoints: KnowledgePoint[] = [
  { id: "kp-math-1-1", chapterId: "chap-math-1", name: "正数和负数", difficulty: 1, parentPointId: null },
  { id: "kp-math-1-2", chapterId: "chap-math-1", name: "有理数的分类", difficulty: 2, parentPointId: null },
  { id: "kp-math-1-3", chapterId: "chap-math-1", name: "有理数的加减法", difficulty: 2, parentPointId: null },
  { id: "kp-math-1-4", chapterId: "chap-math-1", name: "有理数的乘除法", difficulty: 3, parentPointId: null },
  { id: "kp-math-1-5", chapterId: "chap-math-1", name: "有理数的乘方", difficulty: 3, parentPointId: null },

  { id: "kp-math-2-1", chapterId: "chap-math-2", name: "单项式", difficulty: 2, parentPointId: null },
  { id: "kp-math-2-2", chapterId: "chap-math-2", name: "多项式", difficulty: 2, parentPointId: null },
  { id: "kp-math-2-3", chapterId: "chap-math-2", name: "整式的加减运算", difficulty: 3, parentPointId: null },

  { id: "kp-math-3-1", chapterId: "chap-math-3", name: "一元一次方程的概念", difficulty: 1, parentPointId: null },
  { id: "kp-math-3-2", chapterId: "chap-math-3", name: "等式的性质", difficulty: 2, parentPointId: null },
  { id: "kp-math-3-3", chapterId: "chap-math-3", name: "解一元一次方程", difficulty: 3, parentPointId: null },
  { id: "kp-math-3-4", chapterId: "chap-math-3", name: "一元一次方程的应用题", difficulty: 4, parentPointId: null },

  { id: "kp-math-4-1", chapterId: "chap-math-4", name: "几何图形的分类", difficulty: 1, parentPointId: null },
  { id: "kp-math-4-2", chapterId: "chap-math-4", name: "直线、射线、线段", difficulty: 2, parentPointId: null },
  { id: "kp-math-4-3", chapterId: "chap-math-4", name: "角的概念与计算", difficulty: 3, parentPointId: null },

  { id: "kp-math-5-1", chapterId: "chap-math-5", name: "二元一次方程组的概念", difficulty: 2, parentPointId: null },
  { id: "kp-math-5-2", chapterId: "chap-math-5", name: "代入消元法", difficulty: 3, parentPointId: null },
  { id: "kp-math-5-3", chapterId: "chap-math-5", name: "加减消元法", difficulty: 3, parentPointId: null },
  { id: "kp-math-5-4", chapterId: "chap-math-5", name: "二元一次方程组的应用", difficulty: 4, parentPointId: null },

  { id: "kp-physics-1-1", chapterId: "chap-physics-1", name: "声音的产生与传播", difficulty: 2, parentPointId: null },
  { id: "kp-physics-1-2", chapterId: "chap-physics-1", name: "声音的特性", difficulty: 2, parentPointId: null },
  { id: "kp-physics-1-3", chapterId: "chap-physics-1", name: "声的利用", difficulty: 1, parentPointId: null },
  { id: "kp-physics-1-4", chapterId: "chap-physics-1", name: "噪声的危害和控制", difficulty: 1, parentPointId: null },

  { id: "kp-physics-2-1", chapterId: "chap-physics-2", name: "光的直线传播", difficulty: 2, parentPointId: null },
  { id: "kp-physics-2-2", chapterId: "chap-physics-2", name: "光的反射", difficulty: 3, parentPointId: null },
  { id: "kp-physics-2-3", chapterId: "chap-physics-2", name: "平面镜成像", difficulty: 3, parentPointId: null },
  { id: "kp-physics-2-4", chapterId: "chap-physics-2", name: "光的折射", difficulty: 3, parentPointId: null },

  { id: "kp-physics-3-1", chapterId: "chap-physics-3", name: "透镜的分类", difficulty: 1, parentPointId: null },
  { id: "kp-physics-3-2", chapterId: "chap-physics-3", name: "凸透镜成像规律", difficulty: 4, parentPointId: null },
  { id: "kp-physics-3-3", chapterId: "chap-physics-3", name: "眼睛和眼镜", difficulty: 2, parentPointId: null },

  { id: "kp-physics-4-1", chapterId: "chap-physics-4", name: "温度", difficulty: 1, parentPointId: null },
  { id: "kp-physics-4-2", chapterId: "chap-physics-4", name: "熔化和凝固", difficulty: 3, parentPointId: null },
  { id: "kp-physics-4-3", chapterId: "chap-physics-4", name: "汽化和液化", difficulty: 3, parentPointId: null },

  { id: "kp-english-1-1", chapterId: "chap-english-1", name: "be动词的用法", difficulty: 1, parentPointId: null },
  { id: "kp-english-1-2", chapterId: "chap-english-1", name: "一般现在时的构成", difficulty: 2, parentPointId: null },
  { id: "kp-english-1-3", chapterId: "chap-english-1", name: "第三人称单数变化规则", difficulty: 2, parentPointId: null },

  { id: "kp-english-2-1", chapterId: "chap-english-2", name: "一般过去时的构成", difficulty: 2, parentPointId: null },
  { id: "kp-english-2-2", chapterId: "chap-english-2", name: "规则动词过去式变化", difficulty: 2, parentPointId: null },
  { id: "kp-english-2-3", chapterId: "chap-english-2", name: "不规则动词过去式", difficulty: 3, parentPointId: null },

  { id: "kp-chinese-1-1", chapterId: "chap-chinese-1", name: "古诗词默写", difficulty: 2, parentPointId: null },
  { id: "kp-chinese-1-2", chapterId: "chap-chinese-1", name: "文言文实词理解", difficulty: 3, parentPointId: null },
  { id: "kp-chinese-1-3", chapterId: "chap-chinese-1", name: "文言文虚词用法", difficulty: 4, parentPointId: null },

  { id: "kp-chinese-2-1", chapterId: "chap-chinese-2", name: "记叙文阅读", difficulty: 3, parentPointId: null },
  { id: "kp-chinese-2-2", chapterId: "chap-chinese-2", name: "说明文阅读", difficulty: 3, parentPointId: null },

  { id: "kp-chemistry-1-1", chapterId: "chap-chemistry-1", name: "化学实验基本操作", difficulty: 2, parentPointId: null },
  { id: "kp-chemistry-1-2", chapterId: "chap-chemistry-1", name: "药品的取用规则", difficulty: 1, parentPointId: null },
  { id: "kp-chemistry-1-3", chapterId: "chap-chemistry-1", name: "加热与过滤操作", difficulty: 2, parentPointId: null },

  { id: "kp-chemistry-2-1", chapterId: "chap-chemistry-2", name: "空气的组成", difficulty: 1, parentPointId: null },
  { id: "kp-chemistry-2-2", chapterId: "chap-chemistry-2", name: "氧气的性质", difficulty: 2, parentPointId: null },
  { id: "kp-chemistry-2-3", chapterId: "chap-chemistry-2", name: "氧气的制取", difficulty: 3, parentPointId: null },

  { id: "kp-biology-1-1", chapterId: "chap-biology-1", name: "生物的特征", difficulty: 1, parentPointId: null },
  { id: "kp-biology-1-2", chapterId: "chap-biology-1", name: "调查周边的生物", difficulty: 1, parentPointId: null },

  { id: "kp-biology-2-1", chapterId: "chap-biology-2", name: "生态系统的组成", difficulty: 2, parentPointId: null },
  { id: "kp-biology-2-2", chapterId: "chap-biology-2", name: "食物链和食物网", difficulty: 3, parentPointId: null },

  { id: "kp-history-1-1", chapterId: "chap-history-1", name: "北京人", difficulty: 1, parentPointId: null },
  { id: "kp-history-1-2", chapterId: "chap-history-1", name: "原始农耕生活", difficulty: 2, parentPointId: null },

  { id: "kp-history-2-1", chapterId: "chap-history-2", name: "夏朝的建立", difficulty: 2, parentPointId: null },
  { id: "kp-history-2-2", chapterId: "chap-history-2", name: "商朝的文明", difficulty: 2, parentPointId: null },
  { id: "kp-history-2-3", chapterId: "chap-history-2", name: "西周的分封制", difficulty: 3, parentPointId: null },

  { id: "kp-geography-1-1", chapterId: "chap-geography-1", name: "地球的形状和大小", difficulty: 1, parentPointId: null },
  { id: "kp-geography-1-2", chapterId: "chap-geography-1", name: "经纬网", difficulty: 3, parentPointId: null },

  { id: "kp-geography-2-1", chapterId: "chap-geography-2", name: "地图三要素", difficulty: 2, parentPointId: null },
  { id: "kp-geography-2-2", chapterId: "chap-geography-2", name: "地形图的判读", difficulty: 3, parentPointId: null },

  { id: "kp-politics-1-1", chapterId: "chap-politics-1", name: "中学序曲", difficulty: 1, parentPointId: null },
  { id: "kp-politics-1-2", chapterId: "chap-politics-1", name: "少年梦想", difficulty: 1, parentPointId: null },

  { id: "kp-politics-2-1", chapterId: "chap-politics-2", name: "学习伴成长", difficulty: 1, parentPointId: null },
  { id: "kp-politics-2-2", chapterId: "chap-politics-2", name: "享受学习", difficulty: 2, parentPointId: null },
];

const achievements: Achievement[] = [
  {
    id: "ach-streak-7",
    type: "streak",
    title: "坚持不懈",
    description: "连续7天复习错题",
    icon: "Flame",
    unlockedAt: null,
    progress: 0,
    target: 7,
  },
  {
    id: "ach-streak-30",
    type: "streak",
    title: "习惯养成",
    description: "连续30天复习错题",
    icon: "Trophy",
    unlockedAt: null,
    progress: 0,
    target: 30,
  },
  {
    id: "ach-milestone-10",
    type: "milestone",
    title: "初出茅庐",
    description: "累计记录10道错题",
    icon: "BookMarked",
    unlockedAt: null,
    progress: 0,
    target: 10,
  },
  {
    id: "ach-milestone-100",
    type: "milestone",
    title: "百题斩",
    description: "累计记录100道错题",
    icon: "Library",
    unlockedAt: null,
    progress: 0,
    target: 100,
  },
  {
    id: "ach-mastery-first",
    type: "mastery",
    title: "首次掌握",
    description: "首次将一道错题标记为已掌握",
    icon: "CheckCircle",
    unlockedAt: null,
    progress: 0,
    target: 1,
  },
  {
    id: "ach-mastery-10",
    type: "mastery",
    title: "融会贯通",
    description: "累计掌握10道错题",
    icon: "Star",
    unlockedAt: null,
    progress: 0,
    target: 10,
  },
  {
    id: "ach-improvement-review",
    type: "improvement",
    title: "温故知新",
    description: "累计完成50次复习",
    icon: "RotateCcw",
    unlockedAt: null,
    progress: 0,
    target: 50,
  },
  {
    id: "ach-improvement-exam",
    type: "improvement",
    title: "自我检测",
    description: "完成首次组卷练习",
    icon: "FileText",
    unlockedAt: null,
    progress: 0,
    target: 1,
  },
];

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const sampleMistakes: Mistake[] = [
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "计算：(-3) × 4 ÷ (-2) + 1",
    subjectId: "subj-math",
    chapterId: "chap-math-1",
    knowledgePointIds: ["kp-math-1-3", "kp-math-1-4"],
    mistakeCause: "calculation_error",
    causeAnalysis: "运算顺序错误，先算了除法再算乘法，没有按照从左到右的顺序计算",
    myAnswer: "7",
    correctAnswer: "7",
    solutionSteps: [
      "原式 = (-3) × 4 ÷ (-2) + 1",
      "= (-12) ÷ (-2) + 1",
      "= 6 + 1",
      "= 7",
    ],
    difficulty: 2,
    source: "数学课本第1章练习",
    masteryLevel: "learning",
    reviewCount: 2,
    consecutiveCorrect: 1,
    nextReviewAt: daysFromNow(3),
    lastReviewAt: daysAgo(1),
    createdAt: daysAgo(5),
    tags: ["有理数", "计算题"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "解方程：3(x - 2) = 2x + 1",
    subjectId: "subj-math",
    chapterId: "chap-math-3",
    knowledgePointIds: ["kp-math-3-3"],
    mistakeCause: "method_error",
    causeAnalysis: "去括号时忘记括号前是负号需要变号，3(x-2)展开时漏掉了符号变化",
    myAnswer: "x = 5",
    correctAnswer: "x = 7",
    solutionSteps: [
      "3(x - 2) = 2x + 1",
      "3x - 6 = 2x + 1",
      "3x - 2x = 1 + 6",
      "x = 7",
    ],
    difficulty: 3,
    source: "期中考试",
    masteryLevel: "new",
    reviewCount: 0,
    consecutiveCorrect: 0,
    nextReviewAt: daysFromNow(1),
    lastReviewAt: null,
    createdAt: daysAgo(2),
    tags: ["方程", "易错"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "凸透镜焦距为10cm，物体放在距透镜15cm处，成像性质是什么？",
    subjectId: "subj-physics",
    chapterId: "chap-physics-3",
    knowledgePointIds: ["kp-physics-3-2"],
    mistakeCause: "concept_confusion",
    causeAnalysis: "混淆了凸透镜成像规律中物距与焦距的关系，记错了f<u<2f时的成像特点",
    myAnswer: "成正立放大的虚像",
    correctAnswer: "成倒立放大的实像",
    solutionSteps: [
      "物距u=15cm，焦距f=10cm",
      "f < u < 2f，即10 < 15 < 20",
      "根据凸透镜成像规律：f < u < 2f时，成倒立、放大的实像",
      "像距v > 2f",
    ],
    difficulty: 4,
    source: "物理单元测试",
    masteryLevel: "learning",
    reviewCount: 1,
    consecutiveCorrect: 0,
    nextReviewAt: daysFromNow(1),
    lastReviewAt: daysAgo(3),
    createdAt: daysAgo(7),
    tags: ["凸透镜", "成像规律"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "一束光从空气斜射入水中，折射角与入射角的关系？",
    subjectId: "subj-physics",
    chapterId: "chap-physics-2",
    knowledgePointIds: ["kp-physics-2-4"],
    mistakeCause: "knowledge_gap",
    causeAnalysis: "不理解光从光疏介质进入光密介质时折射角小于入射角的规律",
    myAnswer: "折射角大于入射角",
    correctAnswer: "折射角小于入射角",
    solutionSteps: [
      "光从空气（光疏介质）斜射入水（光密介质）",
      "折射光线向法线偏折",
      "折射角小于入射角",
    ],
    difficulty: 3,
    source: "物理课本第2章习题",
    masteryLevel: "familiar",
    reviewCount: 3,
    consecutiveCorrect: 2,
    nextReviewAt: daysFromNow(7),
    lastReviewAt: daysAgo(2),
    createdAt: daysAgo(14),
    tags: ["光的折射", "基础概念"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "She ___ (go) to school every day.",
    subjectId: "subj-english",
    chapterId: "chap-english-1",
    knowledgePointIds: ["kp-english-1-3"],
    mistakeCause: "careless",
    causeAnalysis: "主语是第三人称单数She，动词应加es，但粗心写成了go而不是goes",
    myAnswer: "go",
    correctAnswer: "goes",
    solutionSteps: [
      "主语She是第三人称单数",
      "一般现在时中，第三人称单数动词需变化",
      "go → goes（以o结尾加es）",
    ],
    difficulty: 1,
    source: "英语课后练习",
    masteryLevel: "mastered",
    reviewCount: 4,
    consecutiveCorrect: 3,
    nextReviewAt: daysFromNow(30),
    lastReviewAt: daysAgo(5),
    createdAt: daysAgo(20),
    tags: ["一般现在时", "第三人称单数"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "实验室制取氧气时，检查装置气密性的方法是什么？",
    subjectId: "subj-chemistry",
    chapterId: "chap-chemistry-2",
    knowledgePointIds: ["kp-chemistry-2-3", "kp-chemistry-1-1"],
    mistakeCause: "misread",
    causeAnalysis: "审题不清，题目问的是检查气密性，回答成了收集氧气的方法",
    myAnswer: "用排水法收集氧气",
    correctAnswer: "将导管一端浸入水中，双手紧贴容器外壁，若导管口有气泡冒出，松手后水沿导管上升，说明装置气密性良好",
    solutionSteps: [
      "将导管一端放入水中",
      "双手紧贴容器外壁（利用手的热量使瓶内气体膨胀）",
      "观察导管口是否有气泡冒出",
      "松手后观察水是否沿导管上升形成水柱",
    ],
    difficulty: 2,
    source: "化学期中考试",
    masteryLevel: "learning",
    reviewCount: 1,
    consecutiveCorrect: 0,
    nextReviewAt: daysFromNow(1),
    lastReviewAt: daysAgo(4),
    createdAt: daysAgo(10),
    tags: ["氧气制取", "实验操作"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "西周实行分封制的目的是什么？",
    subjectId: "subj-history",
    chapterId: "chap-history-2",
    knowledgePointIds: ["kp-history-2-3"],
    mistakeCause: "knowledge_gap",
    causeAnalysis: "对分封制的背景和目的理解不深，只记住了表面概念",
    myAnswer: "为了奖励功臣",
    correctAnswer: "为了巩固周王的统治，稳定周朝的政治秩序，扩大统治范围",
    solutionSteps: [
      "分封制的背景：西周建立后需要巩固统治",
      "目的：巩固周天子对全国的统治",
      "作用：稳定政治秩序，扩大统治范围",
      "对象：亲族、功臣、先代贵族",
    ],
    difficulty: 3,
    source: "历史单元测试",
    masteryLevel: "new",
    reviewCount: 0,
    consecutiveCorrect: 0,
    nextReviewAt: daysFromNow(1),
    lastReviewAt: null,
    createdAt: daysAgo(1),
    tags: ["分封制", "西周"],
  },
  {
    id: uuidv4(),
    imageUrl: "",
    ocrText: "某地位于东经120°、北纬30°，该地位于哪个半球？",
    subjectId: "subj-geography",
    chapterId: "chap-geography-1",
    knowledgePointIds: ["kp-geography-1-2"],
    mistakeCause: "concept_confusion",
    causeAnalysis: "混淆了东西半球和南北半球的划分界线，误以为东经一定在东半球",
    myAnswer: "东半球、北半球",
    correctAnswer: "东半球、北半球（东经120°在东半球范围内，北纬30°在北半球）",
    solutionSteps: [
      "东西半球分界线：20°W和160°E",
      "东经120°在20°W向东到160°E之间，属于东半球",
      "南北半球分界线：赤道（0°纬线）",
      "北纬30°在赤道以北，属于北半球",
    ],
    difficulty: 3,
    source: "地理课堂练习",
    masteryLevel: "familiar",
    reviewCount: 2,
    consecutiveCorrect: 2,
    nextReviewAt: daysFromNow(7),
    lastReviewAt: daysAgo(3),
    createdAt: daysAgo(12),
    tags: ["经纬网", "半球划分"],
  },
];

const sampleSolutionSteps: SolutionStep[] = sampleMistakes.flatMap((m) =>
  m.solutionSteps.map((content, index) => ({
    id: uuidv4(),
    mistakeId: m.id,
    order: index + 1,
    content,
  }))
);

export async function seedDatabase() {
  const subjectCount = await db.subjects.count();
  if (subjectCount > 0) return;

  await db.transaction(
    "rw",
    [
      db.subjects,
      db.chapters,
      db.knowledgePoints,
      db.mistakes,
      db.mistakeKnowledgePoints,
      db.solutionSteps,
      db.reviewRecords,
      db.achievements,
    ],
    async () => {
      await db.subjects.bulkAdd(subjects);
      await db.chapters.bulkAdd(chapters);
      await db.knowledgePoints.bulkAdd(knowledgePoints);
      await db.achievements.bulkAdd(achievements);

      await db.mistakes.bulkAdd(sampleMistakes);

      const mkps = sampleMistakes.flatMap((m) =>
        m.knowledgePointIds.map((kpId) => ({
          mistakeId: m.id,
          knowledgePointId: kpId,
        }))
      );
      await db.mistakeKnowledgePoints.bulkAdd(mkps);

      await db.solutionSteps.bulkAdd(sampleSolutionSteps);

      const reviewRecords: ReviewRecord[] = [];
      sampleMistakes.forEach((m, idx) => {
        if (idx === 0) {
          reviewRecords.push(
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(5),
              selfAssessment: 2,
              masteryLevel: "new",
              note: "第一次复习，不太熟练",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(3),
              selfAssessment: 2,
              masteryLevel: "learning",
              note: "还是容易搞混运算顺序",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(1),
              selfAssessment: 3,
              masteryLevel: "learning",
              note: "这次算对了，但速度有点慢",
            }
          );
        }
        if (idx === 2) {
          reviewRecords.push({
            id: uuidv4(),
            mistakeId: m.id,
            reviewedAt: daysAgo(3),
            selfAssessment: 2,
            masteryLevel: "learning",
            note: "成像规律还是记不住",
          });
        }
        if (idx === 3) {
          reviewRecords.push(
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(10),
              selfAssessment: 2,
              masteryLevel: "learning",
              note: "光疏光密概念模糊",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(5),
              selfAssessment: 3,
              masteryLevel: "familiar",
              note: "基本理解了",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(2),
              selfAssessment: 3,
              masteryLevel: "familiar",
              note: "掌握得不错了",
            }
          );
        }
        if (idx === 4) {
          reviewRecords.push(
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(15),
              selfAssessment: 2,
              masteryLevel: "learning",
              note: "又忘了加es",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(10),
              selfAssessment: 3,
              masteryLevel: "familiar",
              note: "这次记住了",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(7),
              selfAssessment: 3,
              masteryLevel: "familiar",
              note: "比较熟练了",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(5),
              selfAssessment: 4,
              masteryLevel: "mastered",
              note: "完全掌握了",
            }
          );
        }
        if (idx === 5) {
          reviewRecords.push({
            id: uuidv4(),
            mistakeId: m.id,
            reviewedAt: daysAgo(4),
            selfAssessment: 2,
            masteryLevel: "learning",
            note: "审题要仔细",
          });
        }
        if (idx === 7) {
          reviewRecords.push(
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(8),
              selfAssessment: 2,
              masteryLevel: "learning",
              note: "东西半球分界线记不清",
            },
            {
              id: uuidv4(),
              mistakeId: m.id,
              reviewedAt: daysAgo(3),
              selfAssessment: 3,
              masteryLevel: "familiar",
              note: "这次分清了",
            }
          );
        }
      });
      await db.reviewRecords.bulkAdd(reviewRecords);
    }
  );
}
