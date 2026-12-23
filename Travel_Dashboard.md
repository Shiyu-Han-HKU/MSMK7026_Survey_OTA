# Travel Consumer Insights Dashboard --- 开发文档

## 1. 项目目标

开发一个单页、响应式的旅行消费者调研仪表盘。仪表盘读取问卷后台数据，并在数据新增、修改或删除后自动重新计算指标及刷新图表。

**核心要求：不在前端写死统计数字。** 所有
KPI、人数、比例、排序和图表数据均由当前有效答卷动态计算。

-   调研样本：当前基准数据为 N = 30，后续以实际有效答卷数动态计算。
-   问卷范围：Q1--Q4。
-   页面语言：英文图表字段为主，可提供中文标题或双语标签。
-   页面形态：单页 Dashboard，不分页。
-   数据原则：只展示真实提交的答卷；测试数据与正式数据必须分开。

## 2. 数据来源与更新机制

### 2.1 数据来源

仪表盘连接在线问卷系统的答卷数据表。建议采用逐份答卷结构：

-   一行代表一位受访者。
-   `Respondent_ID` 为匿名唯一编号。
-   每个选项或量表项目对应独立字段。
-   多选题字段使用 `1/0`。
-   Q2 五级量表字段使用 `1–5`。
-   未作答应保存为 `NULL`，不可自动当作 `0`。

字段名沿用现有 Excel respondent matrix。

### 2.2 数据更新

每次答卷提交、修改或删除后：

1.  更新答卷数据。
2.  重新计算有效样本数及各题统计值。
3.  更新 KPI 与图表。
4.  更新最后刷新时间。

建议优先使用数据库实时订阅或服务器推送；若当前技术架构不支持，可先采用定时轮询。页面应显示
`Last updated` 时间。

### 2.3 有效样本口径

-   `N`：符合筛选条件且已提交的匿名答卷数。
-   每道题的有效样本数应单独计算，避免未作答被计入分母。
-   多选题的选项人数可以相加超过 N，比例也可以合计超过 100%。
-   单选题各选项比例在完整作答时合计为 100%。
-   Q2 每个规划事项单独计算有效评分数。

## 3. 问卷字段结构

### Q1 --- Channel Behaviour

题型：多选题，Planning 与 Booking 分开统计。

  Field                            Description
  -------------------------------- --------------------------------------
  `Q1_Planning_Social_Media`       Planning --- Social media
  `Q1_Planning_AI_Assistant`       Planning --- AI assistant
  `Q1_Planning_Search_Maps`        Planning --- Search engines and maps
  `Q1_Planning_Ecommerce`          Planning --- E-commerce platforms
  `Q1_Planning_OTA`                Planning --- Online travel agencies
  `Q1_Planning_Supplier_Website`   Planning --- Supplier websites
  `Q1_Planning_Other`              Planning --- Other
  `Q1_Booking_Social_Media`        Booking --- Social media
  `Q1_Booking_AI_Assistant`        Booking --- AI assistant
  `Q1_Booking_Search_Maps`         Booking --- Search engines and maps
  `Q1_Booking_Ecommerce`           Booking --- E-commerce platforms
  `Q1_Booking_OTA`                 Booking --- Online travel agencies
  `Q1_Booking_Supplier_Website`    Booking --- Supplier websites
  `Q1_Booking_Other`               Booking --- Other

计算方式：

-   选项人数 = 该字段值为 `1` 的答卷数。
-   选项比例 = 选项人数 ÷ Q1 对应阶段的有效答卷数 × 100%。
-   Planning 与 Booking 使用同一图表对照，不合并分母。

图表：分组横向柱状图（Grouped Horizontal Bar Chart）。

-   Y 轴：渠道。
-   X 轴：选择人数或选择比例。
-   两组系列：Planning、Booking。
-   默认按 Planning 或 Booking
    的较高值排序；建议固定渠道顺序，避免数据刷新时图表跳动。
-   Tooltip 显示人数、比例及有效样本数。

### Q2 --- Planning Difficulties

题型：矩阵单选题，每个规划事项记录一个 1--5 分。

  -----------------------------------------------------------------------
  Field                               Planning task
  ----------------------------------- -----------------------------------
  `Q2_Info_Search`                    Finding and comparing information

  `Q2_Transport_Coordination`         Coordinating transport and
                                      itinerary

  `Q2_Travel_Companions`              Considering travel companions

  `Q2_Service_Benefits`               Understanding service benefits

  `Q2_Total_Cost_Estimation`          Estimating total costs

  `Q2_Budget_Satisfaction`            Planning a satisfactory trip within
                                      budget
  -----------------------------------------------------------------------

量表定义：

    Score Label
  ------- ----------------------------
        1 Very easy
        2 Easy
        3 Neither easy nor difficult
        4 Difficult
        5 Very difficult

计算方式：

-   每个事项分别统计 1--5 分人数及比例。
-   高难度比例 =（评分 4 人数 + 评分 5 人数）÷ 该事项有效评分人数 ×
    100%。
-   低难度比例 =（评分 1 人数 + 评分 2 人数）÷ 该事项有效评分人数 ×
    100%。
-   平均分可作为辅助指标，不应取代五级分布。

图表：发散式 Likert 堆叠条形图（Diverging Likert Chart）。

-   每个规划事项一条横向条形。
-   1、2 分显示在中性点左侧；4、5 分显示在右侧；3 分居中。
-   Tooltip 显示各评分人数和比例。
-   可按高难度比例排序，并提供恢复原始题目顺序的选项。

### Q3 --- Actual Travel Experiences

题型：多选题。

  Field           Option
  --------------- -----------------------------------------------
  `Q3_Option_A`   Spent a lot of time researching and comparing
  `Q3_Option_B`   Found a more suitable option after booking
  `Q3_Option_C`   Discovered benefits only after check-in
  `Q3_Option_D`   Incurred extra costs due to poor arrangements
  `Q3_Option_E`   Gave up services due to budget
  `Q3_Option_F`   Exceeded original budget
  `Q3_Option_G`   None of the above

计算方式：

-   选项人数 = 该选项值为 `1` 的答卷数。
-   选项比例 = 选项人数 ÷ Q3 有效答卷数 × 100%。
-   这是多选题，各选项比例不要求合计为 100%。
-   若 G（None of the above）被选择，应检查同一答卷是否同时选择
    A--F；如有冲突，应标记数据质量问题。

图表：横向排名柱状图（Ranked Horizontal Bar Chart）。

-   默认按选择比例从高到低排序。
-   显示百分比与人数。
-   重点突出高频经历，其余选项保持低视觉权重。
-   Tooltip 显示 `count / valid N`。

### Q4 --- Supplier Benefit Discovery

题型：单选题。

  Field           Option
  --------------- -----------------------------------------------------
  `Q4_Option_A`   Actively searched or contacted hotel before booking
  `Q4_Option_B`   Mainly relied on booking-page information
  `Q4_Option_C`   Usually checked details after booking
  `Q4_Option_D`   Rarely or never checked additional services

计算方式：

-   选项人数 = 该选项值为 `1` 的答卷数。
-   选项比例 = 选项人数 ÷ Q4 有效答卷数 × 100%。
-   单选题每份有效答卷只能有一个选项为 `1`。
-   若同一答卷出现多个 `1`，应标记为无效或待检查，不可静默纳入统计。

图表：环形图（Donut Chart）或 100% 堆叠条形图。

-   展示四种信息获取行为的分布。
-   中心可显示 Q4 有效样本数。
-   图例显示选项名称、人数和比例。
-   默认突出占比最高的选项。

## 4. 页面布局

采用单页、桌面端优先并兼容平板和手机的响应式布局。

### 顶部标题区

-   标题：`Travel Consumer Insights`
-   副标题：`Travel Planning & Booking Survey`
-   显示有效样本数 `N`。
-   显示 `Last updated` 时间。
-   如提供筛选器，所有图表和 KPI 必须同步响应筛选条件。

### 第一行：KPI Cards

建议显示 4 个动态指标：

1.  Planning --- Social media 使用比例。
2.  Planning --- AI assistant 使用比例。
3.  Q3 --- 花费大量时间搜集比较信息的比例。
4.  Q4 --- 主要依赖预订页面的比例。

KPI
标题应清楚标明对应题目和统计口径。不要把不同题目的指标误称为同一行为。

### 第二行：Q1 Channel Behaviour

-   横跨页面全宽。
-   展示 Planning 与 Booking 渠道对比。
-   保留全部渠道，包括当前为 0
    的选项；如视觉拥挤，可默认折叠低频渠道，但不可删除数据。

### 第三行：Q2 与 Q3

-   桌面端左右双栏。
-   左侧 Q2：Diverging Likert Chart。
-   右侧 Q3：Ranked Horizontal Bar Chart。
-   小屏幕改为上下排列。

### 第四行：Q4 Supplier Benefit Discovery

-   展示环形图或 100% 堆叠条形图。
-   旁边可放置与 Q3 的关联提示：Q3 中"入住后才发现权益"的比例。
-   该提示只用于并列观察，不得表述为已证实的因果关系。

## 5. Q3 与 Q4 的联动呈现

Q3 的"入住后才发现权益"衡量实际旅行经历；Q4
衡量消费者通常如何获取酒店额外服务信息。

可并列显示：

-   Q3 --- Discovered benefits only after check-in。
-   Q4 --- Mainly relied on booking-page information。

两者属于不同题目的汇总结果。除非使用真实逐人答卷进行交叉分析，否则不得声称
Q4 的某类受访者就是 Q3 中发现权益的人，也不得推断两者存在因果关系。

## 6. 交互与筛选

建议提供以下基础交互：

-   时间范围：如问卷系统保存提交时间，可按日期筛选。
-   答卷状态：仅统计已提交且有效的答卷。
-   图表 Tooltip：显示选项、人数、比例、有效 N。
-   图表排序：支持按比例排序或恢复题目原始顺序。
-   数据刷新：收到新答卷后自动更新，不要求手动改图表配置。
-   导出：允许导出当前筛选条件下的统计 CSV；原始答卷导出应受权限控制。

如果当前没有时间戳或分组变量，不应展示相应筛选器。

## 7. 数据质量与准确性规则

1.  不将空值自动转换为 `0`。
2.  多选题允许同一受访者选择多个选项。
3.  单选题每份有效答卷只允许一个选项。
4.  Q2 每个事项只允许 1--5 的整数评分。
5.  对"None of the above"与其他选项同时被选中的答卷进行校验。
6.  分母使用对应题目的有效答卷数，而不是固定使用总样本数。
7.  百分比显示 1 位小数；底层计算保留完整精度。
8.  图表更新后同步更新 KPI、Tooltip 和样本数。
9.  不根据选项总人数反推或生成个人答卷。
10. 测试数据、模拟数据和正式调研数据必须隔离；仪表盘正式模式只读取真实提交记录。

## 8. 当前基准数据（用于开发验收）

以下数字仅作为当前已提供汇总结果的验收基准。上线后应由实时答卷数据重新计算，不得将这些数字写死在前端。

### Q1 --- Planning / Booking

  Channel                     Planning   Booking
  ------------------------- ---------- ---------
  Social media                      30        26
  AI assistants                     29        25
  Search engines and maps           26         1
  E-commerce platforms              18        29
  Online travel agencies             8        27
  Supplier websites                  2        12
  Other                              0         1

### Q2 --- Rating frequency

  Planning task                                  1    2   3    4    5
  -------------------------------------------- --- ---- --- ---- ----
  Finding and comparing information              1    3   6   13    7
  Coordinating transport and itinerary           1    9   1   10    9
  Considering travel companions                  6   12   8    3    1
  Understanding service benefits                 1    3   9   12    5
  Estimating total costs                         0    2   5   10   13
  Planning a satisfactory trip within budget     1    4   7   11    7

### Q3 --- Travel experiences

  Option                                            Count
  ----------------------------------------------- -------
  Spent a lot of time researching and comparing        26
  Found a more suitable option after booking           20
  Discovered benefits only after check-in              18
  Incurred extra costs due to poor arrangements        16
  Gave up services due to budget                       16
  Exceeded original budget                             13
  None of the above                                     0

### Q4 --- Supplier benefit discovery

  Option                                                  Count
  ----------------------------------------------------- -------
  Actively searched or contacted hotel before booking         8
  Mainly relied on booking-page information                  17
  Usually checked details after booking                       3
  Rarely or never checked additional services                 2

**重要：**
当前逐人矩阵曾按汇总人数随机分配，用于版式或功能测试，不是真实逐人答卷。正式仪表盘上线前，必须以真实在线问卷提交记录替换测试矩阵。以上汇总数字可以作为验收测试数据，但不得据此进行个人层级交叉分析。

## 9. 验收标准

-   新增一份有效答卷后，N 和对应题目统计自动更新。
-   修改或删除答卷后，相关指标和图表同步更新。
-   Q1 的 Planning、Booking 两组数据分别计算。
-   Q2 每个事项的五级分布准确，且各项频数合计等于该项有效评分人数。
-   Q3 多选比例不强制合计为 100%。
-   Q4 单选比例在所有有效答卷完整作答时合计为 100%。
-   未作答数据不会被误算为未选择。
-   所有图表在桌面、平板和手机尺寸下均可阅读。
-   正式模式不读取随机重建的测试答卷。
