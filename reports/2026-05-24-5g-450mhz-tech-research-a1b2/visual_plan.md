# Visual Plan

## Context
- report: report.md
- purpose: 帮助通信行业技术人员快速理解450MHz 5G技术体系的全貌、核心判断和关键风险
- status: applied

## Plan

| slot | purpose | type | content_source | must_have | output |
|---|---|---|---|---|---|
| 执行摘要后 | 建立报告整体语境，呈现5G低频段覆盖图景 | AI 概念图 | 主线判断 | 可选 | images/overview.png |
| 第二章：频谱分配 | 展示全球主要国家450MHz频谱分配对比 | Markdown 表格 | 子报告 d1 | 必须 | report.md 内表格 |
| 第三章：技术特性 | 对比450MHz与中高频段覆盖/速率/穿透差异 | Markdown 表格 | 子报告 d2 | 必须 | report.md 内表格 |
| 第四章：融合创新 | 展示RedCap+450MHz+卫星融合架构 | Mermaid flowchart | 子报告 d3 | 必须 | report.md 内 Mermaid |
| 第五章：产业链 | 展示450MHz 5G产业链全景 | Mermaid flowchart | 子报告 d4 | 必须 | report.md 内 Mermaid |
| 第六章：应用场景 | 场景与需求匹配矩阵 | Markdown 矩阵表 | 子报告 d5 | 必须 | report.md 内表格 |

## Notes
- 450MHz 5G是技术性话题，数据驱动，优先使用表格和Mermaid而非AI配图
- AI概念图仅用于建立语境，不承载精确数据
- 如sn-image-base不可用，AI概念图改用Mermaid替代
