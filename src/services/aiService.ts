import { v4 as uuidv4 } from "uuid";
import type { Mistake, GeneratedQuestion } from "@/types";

const similarQuestionTemplates: Record<string, { content: string; answer: string; explanation: string }[]> = {
  "kp-math-1-3": [
    {
      content: "计算：(-5) × 3 ÷ (-5) - 2",
      answer: "1",
      explanation: "原式 = (-15) ÷ (-5) - 2 = 3 - 2 = 1，注意从左到右的运算顺序",
    },
    {
      content: "计算：8 ÷ (-4) × (-3)",
      answer: "6",
      explanation: "原式 = (-2) × (-3) = 6，乘除同级运算从左到右",
    },
  ],
  "kp-math-1-4": [
    {
      content: "计算：(-2)³ × (-3)²",
      answer: "-72",
      explanation: "(-2)³ = -8，(-3)² = 9，所以原式 = -8 × 9 = -72",
    },
  ],
  "kp-math-3-3": [
    {
      content: "解方程：2(x + 3) = 5x - 6",
      answer: "x = 4",
      explanation: "2x + 6 = 5x - 6，3x = 12，x = 4",
    },
    {
      content: "解方程：4 - 3(x - 1) = x + 2",
      answer: "x = 5/4",
      explanation: "4 - 3x + 3 = x + 2，7 - 3x = x + 2，4x = 5，x = 5/4",
    },
  ],
  "kp-physics-3-2": [
    {
      content: "凸透镜焦距为15cm，物体放在距透镜20cm处，成像性质是什么？",
      answer: "成倒立、放大的实像",
      explanation: "f=15cm，u=20cm，f<u<2f，所以成倒立、放大的实像，像距v>2f",
    },
  ],
  "kp-physics-2-4": [
    {
      content: "一束光从水中斜射入空气中，折射角与入射角的关系？",
      answer: "折射角大于入射角",
      explanation: "光从水（光密介质）射入空气（光疏介质），折射光线远离法线，折射角大于入射角",
    },
  ],
  "kp-english-1-3": [
    {
      content: "He ___ (watch) TV every evening.",
      answer: "watches",
      explanation: "主语He是第三人称单数，watch以ch结尾，加es变为watches",
    },
    {
      content: "My mother ___ (go) to work by bus.",
      answer: "goes",
      explanation: "主语My mother是第三人称单数，go以o结尾，加es变为goes",
    },
  ],
  "kp-chemistry-2-3": [
    {
      content: "实验室用高锰酸钾制取氧气时，试管口为什么要放一团棉花？",
      answer: "防止高锰酸钾粉末进入导管",
      explanation: "高锰酸钾是粉末状，加热时粉末可能随气流进入导管，堵塞导管或影响气体收集",
    },
  ],
  "kp-history-2-3": [
    {
      content: "西周分封制下，诸侯需要承担哪些义务？",
      answer: "诸侯需要向周王进纳贡物、服从周王调兵、定期朝见周王述职",
      explanation: "分封制是权利与义务的结合，诸侯获得土地和人民的统治权，同时必须承担镇守疆土、随从作战、交纳贡赋、朝觐述职等义务",
    },
  ],
  "kp-geography-1-2": [
    {
      content: "某地位于西经30°、南纬20°，该地位于哪个半球？",
      answer: "西半球、南半球",
      explanation: "西经30°在20°W向西到160°E之间，属于西半球；南纬20°在赤道以南，属于南半球",
    },
  ],
};

export async function generateSimilarQuestion(
  mistake: Mistake
): Promise<GeneratedQuestion> {
  const kpId = mistake.knowledgePointIds[0];
  const templates = similarQuestionTemplates[kpId];

  if (templates && templates.length > 0) {
    const template = templates[Math.floor(Math.random() * templates.length)];
    return {
      id: uuidv4(),
      sourceMistakeId: mistake.id,
      content: template.content,
      imageUrl: null,
      options: null,
      answer: template.answer,
      explanation: template.explanation,
      relatedKnowledgePointIds: mistake.knowledgePointIds,
      difficulty: mistake.difficulty,
    };
  }

  return {
    id: uuidv4(),
    sourceMistakeId: mistake.id,
    content: `与原题类似的${mistake.subjectId === "subj-math" ? "数学" : "综合"}练习题（基于知识点生成）`,
    imageUrl: null,
    options: null,
    answer: "参考答案",
    explanation: "这是AI生成的同类题目解析，请根据知识点进行练习",
    relatedKnowledgePointIds: mistake.knowledgePointIds,
    difficulty: mistake.difficulty,
  };
}

export async function analyzeMistakeCause(
  mistake: Mistake
): Promise<string> {
  const causeMap: Record<string, string> = {
    careless:
      "这道题出错主要是因为粗心大意。建议：做题时放慢速度，认真审题，完成后仔细检查计算过程和结果。",
    knowledge_gap:
      "这道题出错主要是因为知识点掌握不牢固。建议：回归课本重新学习相关知识点，理解概念的本质，多做基础练习巩固。",
    concept_confusion:
      "这道题出错主要是因为概念混淆。建议：将易混淆的概念进行对比整理，找出它们的异同点，制作对比表格加深记忆。",
    method_error:
      "这道题出错主要是因为解题方法不正确。建议：总结这类题型的标准解题步骤，按照步骤逐一检查，避免跳步。",
    calculation_error:
      "这道题出错主要是因为计算失误。建议：加强口算和笔算练习，计算时注意正负号和运算顺序，养成验算的习惯。",
    misread:
      "这道题出错主要是因为审题不清。建议：读题时圈出关键信息，明确题目要求和已知条件，避免遗漏重要信息。",
  };

  let analysis = causeMap[mistake.mistakeCause] || "请仔细分析出错原因，针对性改进。";

  if (mistake.knowledgePointIds.length > 0) {
    analysis += `\n\n涉及的知识点需要重点复习，建议通过间隔复习法反复巩固。`;
  }

  if (mistake.reviewCount === 0) {
    analysis += `\n\n这是新记录的错题，建议尽快进行第一次复习。`;
  }

  return analysis;
}

export async function extractKnowledgePoints(
  text: string
): Promise<{ name: string; confidence: number }[]> {
  const keywordMap: Record<string, string[]> = {
    "有理数": ["有理数", "正数", "负数", "绝对值", "相反数"],
    "方程": ["方程", "未知数", "等式", "解方程"],
    "函数": ["函数", "自变量", "因变量", "图像"],
    "几何": ["角", "线段", "三角形", "平行", "垂直"],
    "力学": ["力", "运动", "速度", "加速度", "质量"],
    "光学": ["光", "反射", "折射", "透镜", "成像"],
    "电学": ["电流", "电压", "电阻", "电路"],
    "时态": ["时态", "现在时", "过去时", "将来时", "进行时"],
    "文言文": ["文言文", "实词", "虚词", "通假字", "古今异义"],
    "化学式": ["化学式", "元素", "化合物", "反应"],
    "经纬": ["经度", "纬度", "经纬网", "半球"],
  };

  const results: { name: string; confidence: number }[] = [];

  for (const [kpName, keywords] of Object.entries(keywordMap)) {
    const matchCount = keywords.filter((kw) => text.includes(kw)).length;
    if (matchCount > 0) {
      results.push({
        name: kpName,
        confidence: Math.min(matchCount / keywords.length + 0.3, 1),
      });
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
}
