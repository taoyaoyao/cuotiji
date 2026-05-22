#!/usr/bin/env python3
"""
生成 APL 2026-2027年度规划 Word 文档
交叉合并四份材料：Excel业务规划、PPT战略规划、PPT技术规划、Word架构文档
"""

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import datetime

doc = Document()

# ─── 全局样式设置 ───
style = doc.styles['Normal']
font = style.font
font.name = '微软雅黑'
font.size = Pt(10.5)
font.color.rgb = RGBColor(0x33, 0x33, 0x33)
style.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
style.paragraph_format.line_spacing = 1.5
style.paragraph_format.space_after = Pt(4)

# 标题样式
for level in range(1, 4):
    hs = doc.styles[f'Heading {level}']
    hf = hs.font
    hf.name = '微软雅黑'
    hf.bold = True
    hf.color.rgb = RGBColor(0x1a, 0x3c, 0x6e)
    hs.element.rPr.rFonts.set(qn('w:eastAsia'), '微软雅黑')
    if level == 1:
        hf.size = Pt(18)
        hs.paragraph_format.space_before = Pt(24)
        hs.paragraph_format.space_after = Pt(12)
    elif level == 2:
        hf.size = Pt(14)
        hs.paragraph_format.space_before = Pt(18)
        hs.paragraph_format.space_after = Pt(8)
    else:
        hf.size = Pt(12)
        hs.paragraph_format.space_before = Pt(12)
        hs.paragraph_format.space_after = Pt(6)

def add_table(doc, headers, rows, col_widths=None):
    """添加格式化表格"""
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = 'Light Grid Accent 1'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    # Header
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in p.runs:
                run.bold = True
                run.font.size = Pt(9)
    # Data
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = table.rows[ri + 1].cells[ci]
            cell.text = val
            for p in cell.paragraphs:
                for run in p.runs:
                    run.font.size = Pt(9)
    if col_widths:
        for ri, row_obj in enumerate(table.rows):
            for ci, w in enumerate(col_widths):
                row_obj.cells[ci].width = Cm(w)
    doc.add_paragraph()  # spacing
    return table

def add_bullet(doc, text, level=0):
    p = doc.add_paragraph(text, style='List Bullet')
    p.paragraph_format.left_indent = Cm(1.2 + level * 0.8)
    return p

def add_para(doc, text, bold=False, italic=False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    return p

# ─── 封面 ───
for _ in range(6):
    doc.add_paragraph()

title_p = doc.add_paragraph()
title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title_p.add_run('APL产品线 2026-2027年度规划')
run.font.size = Pt(26)
run.bold = True
run.font.color.rgb = RGBColor(0x1a, 0x3c, 0x6e)

subtitle_p = doc.add_paragraph()
subtitle_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle_p.add_run('——基于 APL业务规划 · 战略规划 · 技术规划 · 网络架构 四源合并')
run.font.size = Pt(12)
run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)

for _ in range(4):
    doc.add_paragraph()

date_p = doc.add_paragraph()
date_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = date_p.add_run(f'编制日期：{datetime.date.today().strftime("%Y年%m月")}')
run.font.size = Pt(11)
run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)

ver_p = doc.add_paragraph()
ver_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = ver_p.add_run('版本 V1.0')
run.font.size = Pt(11)
run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)

doc.add_page_break()

# ─── 目录页（手动） ───
doc.add_heading('目  录', level=1)
toc_items = [
    '一、总体战略目标',
    '二、2026-2027年度核心目标',
    '三、关键技术攻关规划',
    '四、核心产品研发规划',
    '五、软件工具规划',
    '六、APL生态建设规划',
    '七、工程化与质量保障',
    '八、资源需求汇总',
    '九、风险与关键依赖',
]
for item in toc_items:
    p = doc.add_paragraph(item)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    for r in p.runs:
        r.font.size = Pt(12)
doc.add_page_break()

# ═══════════════════════════════════════════
# 一、总体战略目标
# ═══════════════════════════════════════════
doc.add_heading('一、总体战略目标', level=1)

add_para(doc, '打造自主根技术，构建新型工业互联网技术架构，以APL为核心构建智能、网络、安全三大支柱技术体系。立足2025年技术储备与BASF测评基础，在2026-2027年完成从"技术验证"到"规模化商用"的关键跨越。', italic=True)

doc.add_heading('1.1 战略定位', level=2)
add_bullet(doc, '自主可控：APL连接硬件、工业协议、网络架构全栈自主，形成技术壁垒')
add_bullet(doc, '开放兼容：同时支持PROFINET和HART-IP双协议生态，兼容PA/FF存量总线设备')
add_bullet(doc, '用户导向：以"不增加设计院工作量、不降低投运效率"为核心设计原则，降低APL推广门槛')
add_bullet(doc, '生态引领：三年生态合作伙伴达到100家，三年大客户覆盖BASF/SEI/美孚/阿美/马石油等')

doc.add_heading('1.2 2025年回顾与2026年定位', level=2)
add_para(doc, '2025年是APL技术攻坚与基础版本完成之年：AEF6224完成PA&APL端口自适应，AEP6208完成NYX/OMC兼容版本，FF耦合器样机开发启动，BASF测评取得阶段性进展。')
add_para(doc, '2026-2027年是从"样机/测评"走向"产品化/规模应用"的关键窗口期。核心标志性目标：')
add_bullet(doc, 'AEF6224P通过德国Typetest认证、BASF LSCT re-test通过')
add_bullet(doc, 'APL PN/HART-IP/PA三协议混接能力落地商用')
add_bullet(doc, 'SmartEIO-16完成防爆认证并量产，APL-96实现带电2区开箱')
add_bullet(doc, 'IDM支持FDI方式接入HART仪表，支持10K设备管理')
add_bullet(doc, '生态伙伴从50家扩展到80家')

doc.add_page_break()

# ═══════════════════════════════════════════
# 二、2026-2027年度核心目标
# ═══════════════════════════════════════════
doc.add_heading('二、2026-2027年度核心目标', level=1)

doc.add_heading('2.1 2026年度关键里程碑', level=2)

add_table(doc,
    ['序号', '领域', '2026年度目标', '优先级'],
    [
        ['1', 'BASF测评', 'AEF6224P德国Typetest通过；BASF LSCT re-test通过；OMC新方案完成开发', '最高'],
        ['2', '多协议混接', 'NYX场景下AEF6224实现PN/HART-IP/PA混接；AEP6208开发PN主站功能', '高'],
        ['3', 'FF兼容', 'UIO831-FF及FF调理器样机；APL模组兼容FF功能块方案', '高'],
        ['4', '产品量产', 'APL模组支持HART命令通讯转发、自动IP获取、接入控制系统', '高'],
        ['5', '认证', 'SmartEIO-16 ATEX/IECEx认证；新版铸铝机箱3C认证；AEF3536粉尘认证', '高'],
        ['6', '可用性', 'APL-96带电2区开箱；部件批量升级工具；仪表仿真打点能力', '高'],
        ['7', '降本', 'AEF6512/AEF3536铸铝机箱结构降本；APL-96箱体降本', '中'],
        ['8', '生态', '生态伙伴80家；3次展会；1次专业研讨会（昆明）', '高'],
    ],
    col_widths=[1.0, 2.5, 10.0, 1.5]
)

doc.add_heading('2.2 2027年度关键里程碑', level=2)

add_table(doc,
    ['序号', '领域', '2027年度目标', '优先级'],
    [
        ['1', 'BASF产品化', 'BASF评测全面通过，完成产品化', '最高'],
        ['2', '多协议扩展', 'OMC场景混接实现（待定）；AEP6208混接产品化（待定）', '高'],
        ['3', 'FF产品化', 'APL模组FF功能块样机；NYX软件FF功能块样机', '高'],
        ['4', '可用性优化', '优化现场安装、调试效率、成本、易用性', '高'],
        ['5', '认证', 'UL认证；海外船级社认证', '中'],
        ['6', '国产化', '视情况启动APL PHY国产化、SmartEIO-16国产化', '中'],
        ['7', '生态', '生态伙伴100家；3次展会；1次研讨会', '高'],
    ],
    col_widths=[1.0, 2.5, 10.0, 1.5]
)

doc.add_page_break()

# ═══════════════════════════════════════════
# 三、关键技术攻关规划
# ═══════════════════════════════════════════
doc.add_heading('三、关键技术攻关规划', level=1)

doc.add_heading('3.1 多协议混接技术', level=2)
add_para(doc, '市场痛点：中控生态仪表支持HART-IP协议，国际主流仪表支持PROFINET协议，用户有跨厂采购需求。同一现场交换机必须同时支持两类协议。')

add_table(doc,
    ['技术方向', '2026年', '2027年'],
    [
        ['AEF6224多协议混接', 'NYX场景下开发PN接口模块，实现APL PN/HART-IP/PA仪表混接', 'OMC场景实现；其他协议扩展（待定）'],
        ['AEP6208+AEF6512混接', 'AEP6208(PN)开发PN主站功能，支持APL PN接入；混接需兼容HART-IP', 'NYX产品化；OMC实现（待定）'],
        ['HART接入APL', 'AEF2516产品化', '—'],
    ],
    col_widths=[4.0, 5.5, 5.5]
)

doc.add_heading('3.2 APL+PA/FF接口兼容技术', level=2)
add_para(doc, '2025年已完成APL/PA兼容V1.0版本（满足BASF需求），FF耦合器技术攻关取得进展。2026-2027年走向产品化。')

add_table(doc,
    ['技术方向', '2026年', '2027年'],
    [
        ['FF功能块+HART-IP兼容', 'APL模组兼容FF功能块方案（HART-IP上运行FF功能块，RAM优化）；NYX软件兼容方案', '模组FF功能块样机开发；NYX软件兼容样机；新模组开发套件'],
        ['FF接入APL', 'UIO831-FF及FF调理器样机（可定制）；AEP6208+FF耦合器方案；AEF6224接入方案', 'UIO831支持常规+FF调理器方案（待定）；耦合器产品开发'],
    ],
    col_widths=[4.5, 5.5, 5.0]
)

doc.add_heading('3.3 APL连接硬件技术', level=2)

add_table(doc,
    ['技术方向', '2026年', '2027年'],
    [
        ['一区本安', '一区现场交换机开发（接口本安技术、浇封技术）', '视情况产品化'],
        ['24口可开箱维护', '24口可开箱维护样机', '工程应用验证'],
        ['分支冗余', '分支冗余样机', '工程应用验证'],
        ['国产化验证', 'APL PHY国产化验证', '视情况启动产品化'],
        ['Power Class', 'Power Class B (1.17W) 支持', 'Power Class 4'],
        ['物理层测试', 'APL物理层一致性测试', '—'],
    ],
    col_widths=[4.0, 5.5, 5.5]
)

doc.add_heading('3.4 网络管理技术', level=2)
add_bullet(doc, '2026年：开发网络管理服务器，向上连接SCNet，向下连接多个E-BUS，提供嵌入式web接口')
add_bullet(doc, '2026年：APL智能管理系统软件样机')
add_bullet(doc, '2026年：IDM支持10K设备管理，支持FDI替代HART协议解析')
add_bullet(doc, '2027年：优化安装与调试效率，提升易用性')

doc.add_heading('3.5 信息安全技术', level=2)
add_para(doc, '参考自《基于APL的控制系统网络架构-V1 张晓刚》：')
add_bullet(doc, 'TLS/DTLS通信加密（预防）')
add_bullet(doc, '审计日志（syslogs）记录（检测/威慑）')
add_bullet(doc, '端口锁定白名单：APL交换机记录Comission时每端口仪表MAC地址、序列号、型号')
add_bullet(doc, '运行时只允许白名单设备进行实时数据交换，可选增加密钥动态校验')
add_bullet(doc, '仪表替换需重新Comission')

doc.add_page_break()

# ═══════════════════════════════════════════
# 四、核心产品研发规划
# ═══════════════════════════════════════════
doc.add_heading('四、核心产品研发规划', level=1)

doc.add_heading('4.1 产品谱系', level=2)
add_para(doc, 'APL产品谱系按现场交换机层、现场仪器仪表层、软件工具层三个层级组织：')

add_para(doc, '现场交换机层：', bold=True)
add_bullet(doc, 'AEP6208 PowerSwitch（电源交换机）— 2026年支持开箱维护样机、1区安装、诊断能力提升')
add_bullet(doc, 'AEF6512 FieldSwitch（现场交换机）— 2026年支持冗余配置、防爆1区工程样机')
add_bullet(doc, 'AEF6224（24口多协议交换机）— 2026年实现PA&APL&HART/IP三端口自适应')
add_bullet(doc, '特殊行业设备 — 16路现场交换机、16路通用模拟量/数字量信号变送器')
add_bullet(doc, '一区本安现场交换机（12口，支持FF）')

add_para(doc, '现场仪器仪表层：', bold=True)
add_bullet(doc, 'APL模组 — 防爆版本、NYX/OMC兼容、支持HART命令通讯转发')
add_bullet(doc, 'APL适配器 — 支持HART命令实时数据上送、标定')
add_bullet(doc, 'SmartEIO-16 / SmartEIO-96 — 互补方案')
add_bullet(doc, 'APL调理器、电动执行机构适配器、APL手操器')
add_bullet(doc, 'APL 8路温变、APL无线网关')

doc.add_heading('4.2 2026-2027产品路线图', level=2)

add_table(doc,
    ['产品', '2025年基线', '2026年', '2027年'],
    [
        ['AEP6208\nPowerSwitch', 'NYX/OMC兼容版本\n支持PN主站\n220V直接接入\n产品优化', '支持开箱维护样机\n1区安装电源交换机\n提升诊断能力', 'Power Class 4\n92W功率输出'],
        ['SmartEIO-16', 'NYX/OMC兼容\nFF耦合器样机\n超级SmartEIO方案', '支持24V供电电源交换机\n超级SmartEIO技术样机\nATEX/IECEx认证', '国产化评估\n16点机箱腐蚀认证'],
        ['AEF6512\nFieldSwitch', 'NYX/OMC兼容\n降成本\n诊断提升样机', '支持冗余配置\n防爆1区工程样机', '防爆1区工程应用\n国产化评估'],
        ['AEF6224\n24口交换机', 'PA&APL端口自适应\nPN从站+MRP从\nPI一致性认证\nBASF测评', 'PA&APL&HART/IP\n端口自适应\n带电开箱维护\n诊断报警提升', '—'],
        ['APL模组/适配器', '防爆版本模组\nNYX/OMC兼容\n新规范适配器', 'HART命令转发\n自动IP获取\n接入控制系统\n标定小工具', '模组产品化\n适配器产品化'],
    ],
    col_widths=[2.5, 4.0, 4.5, 3.0]
)

doc.add_heading('4.3 硬件新产品（2026-2027）', level=2)
add_para(doc, '参考《基于APL的控制系统网络架构》新增产品规划：')
add_bullet(doc, '现场交换机新结构：360×180×110，支持16通道开孔，细砂纹喷塑（RAL7016/7046）')
add_bullet(doc, '支持4线制仪表的APL现场交换机')
add_bullet(doc, '超级SmartEIO（APL调理器）')
add_bullet(doc, '电动执行机构适配器（8/16DI+2DO+1AI+1AO+RS-485）')
add_bullet(doc, '双腔结构电源交换机套件')
add_bullet(doc, '多路温度变送器 AEF4524/AEF4532（16/24/32通道，直连电源交换机，分组隔离）')
add_bullet(doc, '多路模拟量信号变送器 AEF2516（2路APL Trunk + 16通道I/O）')

doc.add_page_break()

# ═══════════════════════════════════════════
# 五、软件工具规划
# ═══════════════════════════════════════════
doc.add_heading('五、软件工具规划', level=1)

doc.add_heading('5.1 OMC / NYX控制系统', level=2)

add_table(doc,
    ['功能', '2025年基线', '2026年', '2027年'],
    [
        ['APL部件接入', '支持APL部件接入', 'APL仪表必备参数配置（无需IDM）', '提升诊断报警能力'],
        ['状态码', '细颗粒度状态码\n反映仪表详细故障', '可视化APL网络诊断\nHART/PA/PN混合组态\n设备级维护实时报警', '—'],
    ],
    col_widths=[2.5, 4.0, 4.5, 3.0]
)

doc.add_heading('5.2 VF软件（组态工具）', level=2)
add_para(doc, '核心原则："只使用VF软件，系统即可投运"。仪表、现场交换机、电源交换机均不保存组态。')
add_bullet(doc, '各品牌仪表通用化组态 — 不同厂家仪表不需要单独设置（去除配置依赖）')
add_bullet(doc, '通讯位号诊断功能提升 — 质量码精细化管理，区分通道故障/仪表故障/传感器故障')
add_bullet(doc, '现场AI、AO映射功能块 — 在线参数设置、故障诊断、故障安全')
add_bullet(doc, '所见即所得 — 组态逻辑层次与实物一一对应')
add_bullet(doc, '离线组态 — 仪表采购到位前即可完成配置，提升投运速度')

doc.add_heading('5.3 IDC / IDM / PRIDE（智能设备管理）', level=2)

add_table(doc,
    ['功能', '2025年基线', '2026年', '2027年'],
    [
        ['IDM接入', 'NYX IDM支持软总线\nOMC IDM支持EBUS接入\nFDI导入和解析', 'FDI方式EBUS接入管理HART仪表\n支持10K设备管理', '设备预测性维护\n10ms端到端通信'],
        ['IDC', '支持APL部件打点', '智能投运系统开发', '—'],
        ['PRIDE', '—', '—', '深度集成APL设备管理'],
    ],
    col_widths=[2.5, 4.5, 4.0, 3.0]
)

doc.add_heading('5.4 其他工具', level=2)
add_bullet(doc, 'IDC智能投运系统 — 离线设计、离线配置、离线组态一体化')
add_bullet(doc, 'APL手操器 — 手持调试工具开发')
add_bullet(doc, '网络诊断软件 — 实时监视设备/端口连接状态、流量、负荷')
add_bullet(doc, 'APL仪表仿真打点能力 — 2026年实现')
add_bullet(doc, 'APL部件批量升级工具 — 2026年实现')

doc.add_page_break()

# ═══════════════════════════════════════════
# 六、APL生态建设规划
# ═══════════════════════════════════════════
doc.add_heading('六、APL生态建设规划', level=1)

doc.add_heading('6.1 标准规范', level=2)

add_table(doc,
    ['年份', 'TC124（国内标准）', 'FCG基金会（国际标准）'],
    [
        ['2026', '推进APL标准制定\n（设备技术要求）', '加深参与度\n推动FF/HART-IP应用规范落地'],
        ['2027', '推进APL标准制定\n（APL网络要求）', '推动FF/HART-IP规范落地\n跟踪PI、OPC、NAMUR、OPA、SPE联盟动向'],
    ],
    col_widths=[2.0, 6.0, 6.0]
)

add_bullet(doc, '与SEI联合制定应用规范、测试规范')
add_bullet(doc, '争取主导FCG工作组工作')
add_bullet(doc, '寰球工程+中控联合起草《控制系统APL双线以太网工程设计标准》')

doc.add_heading('6.2 大客户合作', level=2)

add_table(doc,
    ['年份', '核心客户', '重点项目'],
    [
        ['2026', 'BASF、马石油、SEI、阿美、美孚', 'BASF评测及产品化\n联合实验室持续兼容性测试'],
        ['2027', 'BASF、马石油、SEI、阿美、美孚、中石油...', '大客户规模扩展\n联合实验室深化'],
    ],
    col_widths=[2.0, 5.0, 7.0]
)

add_bullet(doc, '行业试点项目：医药行业（天新药业、中山百盛）、中石化（塔里木石化、湖南石化、扬子石化、福建联合石化）、国家管网', level=1)
add_bullet(doc, '建设联合实验室（中石化/仪综所共建），进行APL设备测试和应用场景验证', level=1)

doc.add_heading('6.3 生态伙伴建设', level=2)

add_table(doc,
    ['年份', '伙伴目标', '关键动作'],
    [
        ['2026', '80家', '完善APL仪表开发规范（支持高级诊断）\n参与3次展会\n1次专业研讨会'],
        ['2027', '100家', '展会宣传3次\n专业研讨会1次\n模组开发套件推广'],
    ],
    col_widths=[2.0, 2.5, 9.5]
)

add_bullet(doc, 'APL模组开发套件样机 — 2026年推出')
add_bullet(doc, 'APL生态仪表互可操作测试标准化 — 2026年启动')
add_bullet(doc, 'APL网站建设、S2B平台建设、合作伙伴管理平台')
add_bullet(doc, '5页宣传套装：APL整体、交换机、SmartEIO、无线、仪表')
add_bullet(doc, '专利、文章、标准、论坛持续输出')

doc.add_page_break()

# ═══════════════════════════════════════════
# 七、工程化与质量保障
# ═══════════════════════════════════════════
doc.add_heading('七、工程化与质量保障', level=1)

doc.add_heading('7.1 工程化核心思想', level=2)
add_para(doc, '"重中之重，产品成败的关键！只有能够批量生产、批量实施、批量复制的产品才是成功的产品。" ——《基于APL的控制系统网络架构》', italic=True)

add_bullet(doc, '离线设计：网段/网络设计工具、信号流图纸生成、机箱布局/接线图纸自动生成')
add_bullet(doc, '并行投运：仪表安装、布线、信号打点、回路调试并行推进')
add_bullet(doc, '即插即用：仪表和交换机不保存组态，IP自动分配，同型号直接替换')

doc.add_heading('7.2 可用性&可靠性', level=2)
add_table(doc,
    ['方向', '2026年', '2027年'],
    [
        ['QA加固', '软硬件质量加固', '安装调试效率/成本/易用性优化'],
        ['工具链', 'APL部件批量升级工具\nAPL仪表仿真打点能力', '—'],
        ['供电', 'APL主干供电能力提升（AEP6208）', '—'],
        ['开箱', 'APL-96带电2区开箱', '—'],
    ],
    col_widths=[3.0, 6.0, 5.0]
)

doc.add_heading('7.3 认证计划', level=2)

add_table(doc,
    ['认证项', '2026年', '2027年'],
    [
        ['APL产品线防爆', '新版铸铝机箱3C认证\nSmartEIO-16 ATEX/IECEx\nAEF3536粉尘认证\nAEF6224/AEF6224P IECEx/ATEX/3C\n船级社认证', 'UL认证\n海外船级社认证'],
        ['BASF测评认证', 'LSCT re-test通过\nAEF6224P德国Typetest通过', 'BASF测评全面通过'],
        ['PI认证', '—', 'PI一致性认证维护'],
    ],
    col_widths=[3.5, 5.5, 5.0]
)

doc.add_heading('7.4 降本计划', level=2)
add_bullet(doc, '2026年：AEF6512/AEF3536防爆铸铝机箱结构降本优化')
add_bullet(doc, '2026年：APL-96箱体降本、模块降本')
add_bullet(doc, '2026年：自主设计现场交换机外壳（目标成本从450元→200元，交期缩短至2周）')
add_bullet(doc, '国产化验证：APL PHY国产化、SmartEIO-16国产化（视情况启动）')

doc.add_page_break()

# ═══════════════════════════════════════════
# 八、资源需求汇总
# ═══════════════════════════════════════════
doc.add_heading('八、资源需求汇总', level=1)

add_para(doc, '以下汇总自APL业务规划Excel及技术规划中明确的资源需求（人月）：')

add_table(doc,
    ['项目', '仪表/硬件', '嵌入式', '软件', '测试', '结构/资料', '合计'],
    [
        ['1. 系统能力提升', '4', '—', '2', '1', '1', '8'],
        ['2. UIO832移植', '2', '2', '—', '2', '—', '6'],
        ['3. 多协议混接', '—', '8', '4', '3', '—', '15'],
        ['4. 网络管理', '1', '5', '—', '—', '—', '6'],
        ['5. 设备管理', '—', '—', '5', '—', '—', '5'],
        ['6. 环境适应性', '2', '—', '—', '6', '—', '8'],
        ['7. 外壳降本', '—', '—', '—', '—', '4', '4'],
        ['8. APL生态产品', '1', '1', '—', '—', '1', '4'],
        ['9. 一致性测试', '—', '—', '—', '12', '—', '12'],
        ['10. 生态建设', '—', '—', '—', '—', '8', '8'],
    ],
    col_widths=[4.0, 1.5, 1.5, 1.5, 1.5, 1.5, 1.5]
)

add_para(doc, '注：以上为业务规划Excel中明确标出的人员需求。多协议混接（项3）和一致性测试（项9）为资源消耗最大的两个单项。2026年需在2025年基础上重点增补软件和嵌入式资源，尤其是IDM团队需深入参与系统智能化工作。')

doc.add_page_break()

# ═══════════════════════════════════════════
# 九、风险与关键依赖
# ═══════════════════════════════════════════
doc.add_heading('九、风险与关键依赖', level=1)

add_table(doc,
    ['风险项', '影响', '缓解策略'],
    [
        ['BASF测评延期', '核心节点延误，影响全线产品上市节奏', '设置内部里程碑提前于客户节点；备选方案并行推进'],
        ['多协议混接技术复杂度', '15人月投入，单一项目资源占比较高', '分阶段交付：先PN+PA，再HART-IP，再三协议'],
        ['IDM团队资源不足', '智能化功能延期', '文档明确要求IDM团队深入参与，优先保障'],
        ['芯片供应/国产化进度', 'Power Class B/4、多口交换机芯片', '提前锁定备选供应商；国产化验证2026年启动留有余量'],
        ['防爆认证周期', '产品上市推迟', '认证申请与产品开发同步启动，避免串行'],
        ['生态伙伴仪表兼容性', '互可操作测试量大', '提前发布仪表开发规范；模组+开发套件降低伙伴开发门槛'],
    ],
    col_widths=[4.0, 4.5, 5.5]
)

# ─── 结语 ───
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run('— 全文完 —')
run.font.color.rgb = RGBColor(0x99, 0x99, 0x99)
run.font.size = Pt(11)

# ─── 保存 ───
output_path = '/mnt/d/工作/work/1 技术研究/1 工业通信网络/APL/APL产品线2026-2027年度规划.docx'
# Ensure directory exists
import os
os.makedirs(os.path.dirname(output_path), exist_ok=True)
doc.save(output_path)
print(f'文档已生成：{output_path}')
