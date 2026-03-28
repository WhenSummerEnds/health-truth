/**
 * 预存热门谣言数据库
 *
 * 数据来源：
 * - 中国互联网联合辟谣平台 (piyao.org.cn)
 * - 科普中国 (kepuchina.cn)
 * - 丁香医生等权威健康媒体
 *
 * 只关注健康科普类辟谣
 */

import { VerdictType } from '../types';

export interface RumorEntry {
  id: string;
  // 关键词 - 用于匹配用户输入
  keywords: string[];
  // 常见问法模式
  queryPatterns: string[];
  // 判定结果
  verdict: VerdictType;
  // 一句话结论
  summary: string;
  // 详细解释
  detailedExplanation: string;
  // 来源引用
  sources: {
    name: string;
    url: string;
  }[];
  // 最后验证时间
  verifiedAt: string;
  // 分类标签
  category: string;
}

// ==================== 预存辟谣数据 ====================
// 数据来源：验证案例集 + 权威机构公开辟谣内容

const RUMOR_DATABASE: RumorEntry[] = [
  // ==================== 癌症类 ====================
  {
    id: 'rumor_001',
    keywords: ['酸性体质', '致癌', '酸性食物', '碱性体质'],
    queryPatterns: [
      '酸性体质容易得癌症是真的吗',
      '酸性体质致癌',
      '碱性体质更健康吗',
      '酸性食物会导致癌症吗'
    ],
    verdict: VerdictType.FALSE,
    summary: '酸碱体质理论是伪科学，人体pH值由肾脏和呼吸系统严格调节，无法通过饮食改变。',
    detailedExplanation: `酸碱体质理论已被科学界完全辟谣，是伪科学。该理论创始人Robert O. Young已于2018年承认欺诈并无证行医，支付1.05亿美元赔偿。

美国癌症协会明确指出"酸碱体质"是伪科学：
- 人体pH值由肾脏和呼吸系统严格调节，恒定在7.35-7.45之间
- 饮食无法显著改变血液pH值
- 人体会自动维持酸碱平衡，过剩的酸或碱会被肾脏排出

所谓的"酸性体质致癌"没有任何科学依据，癌组织周围的微环境确实偏酸性，但这是癌细胞代谢的结果而非原因。`,
    sources: [
      { name: '美国癌症协会', url: 'https://www.cancer.org/' },
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '癌症'
  },
  {
    id: 'rumor_002',
    keywords: ['柠檬水', '抗癌', '癌症治疗', '柠檬抗癌'],
    queryPatterns: [
      '喝柠檬水可以治疗癌症吗',
      '柠檬水能抗癌吗',
      '热柠檬水抗癌',
      '柠檬是碱性食物能抗癌吗'
    ],
    verdict: VerdictType.FALSE,
    summary: '柠檬水没有抗癌功效，不能替代任何医学治疗。',
    detailedExplanation: `目前没有任何科学证据表明柠檬水可以治疗或预防癌症。

需要澄清的事实：
- 柠檬虽然是碱性食物，但"碱性食物抗癌"这一说法本身缺乏科学依据
- 虽然柠檬中含有的某些植物化合物（如类黄酮）在实验室研究中显示出抗癌活性，但这些研究不能等同于人体效果
- 任何声称"食物能抗癌"的单一疗法都应该谨慎对待

真正的癌症预防和治疗应遵循循证医学：
- 均衡饮食、适量运动、戒烟限酒
- 定期体检筛查
- 确诊后遵医嘱接受规范治疗`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '中国抗癌协会', url: 'http://www.caca.org.cn/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '癌症'
  },
  {
    id: 'rumor_003',
    keywords: ['隔夜菜', '亚硝酸盐', '致癌', '剩菜'],
    queryPatterns: [
      '隔夜菜不能吃会致癌是真的吗',
      '隔夜菜的亚硝酸盐致癌',
      '哪些隔夜菜不能吃',
      '剩菜放久了会致癌吗'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '隔夜菜中的亚硝酸盐含量虽有增加但仍在安全范围内，偶尔食用不必过度担忧。',
    detailedExplanation: `关于隔夜菜致癌的说法具有误导性，需要科学分析：

亚硝酸盐含量问题：
- 隔夜绿叶菜的亚硝酸盐含量可能从3mg/kg增加到7-15mg/kg
- 但远低于国家标准：蔬菜类≤20mg/kg，肉类≤30mg/kg
- WHO的ADI值（每日允许摄入量）为0.07mg/kg体重

需要摄入超过200mg亚硝酸盐才会有急性中毒风险，正常饮食难以达到。

真正需要注意的问题：
- 营养流失（尤其维生素C）
- 细菌滋生（保存不当的情况下）
- 反复加热导致的口感下降

建议：
- 尽快冷藏（2小时内）
- 食用前充分加热
- 优先选择绿叶菜以外的食物留作次日早餐`,
    sources: [
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' },
      { name: '科普中国', url: 'https://www.kepuchina.cn/' },
      { name: '国家食品安全风险评估中心', url: 'https://www.cfsa.net.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '食品安全'
  },

  // ==================== 辐射类 ====================
  {
    id: 'rumor_004',
    keywords: ['手机辐射', '脑癌', '手机致癌', '辐射'],
    queryPatterns: [
      '手机辐射会导致脑癌吗',
      '手机辐射致癌',
      '睡觉手机放枕头边辐射',
      '长期玩手机会得脑瘤吗'
    ],
    verdict: VerdictType.FALSE,
    summary: '手机辐射是非电离辐射，能量远低于电离辐射，目前无证据表明会致癌。',
    detailedExplanation: `手机辐射致癌的说法被权威机构多次辟谣：

辐射类型区分：
- 电离辐射（如X射线）：能量高，能破坏DNA，有确定的致癌风险
- 非电离辐射（如手机、WiFi）：能量低，不能破坏DNA化学键

大量研究结论：
- 美国国家癌症研究所（NCI）持续追踪手机使用与脑癌关系
- WHO下属IARC将手机射频列为"2B类可能致癌物"，主要基于有限的观察性研究
- 2B类意味着：证据不足以排除因果关系，但也不足以确认因果关系
- 日常生活中同样被列为2B类的还有咖啡、腌菜

实际数据显示：
- 过去20年手机使用量大幅增加
- 脑癌发病率并没有显著变化
- 这强有力的证明手机不太可能是致癌因素

安全建议：
- 耳机或免提可减少头部直接暴露
- 儿童应限制手机使用时间`,
    sources: [
      { name: '美国国家癌症研究所', url: 'https://www.cancer.gov/' },
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '辐射安全'
  },
  {
    id: 'rumor_005',
    keywords: ['微波炉辐射', '致癌', '微波炉安全', '微波辐射'],
    queryPatterns: [
      '微波炉加热食物会致癌吗',
      '微波炉辐射致癌',
      '微波炉加热的食物有害吗',
      '微波炉对人体的危害'
    ],
    verdict: VerdictType.FALSE,
    summary: '微波炉加热食物是安全的，不会产生致癌物。',
    detailedExplanation: `微波炉致癌是经典的健康谣言，已被多次辟谣：

微波炉工作原理：
- 使用约2.45GHz频率的非电离辐射
- 只能引起食物中的水分子振动产生热量
- 不会改变食物分子结构
- 不会产生新的有害物质

权威机构确认：
- WHO明确表示微波炉烹饪是安全的
- 美国FDA确认微波炉符合安全标准
- 不会使食物产生放射性或致癌物

使用安全注意事项：
- 使用合格的微波炉专用容器
- 避免使用金属容器（会产生电弧）
- 避免使用非食品级塑料容器（可能释放有害物质）
- 加热时保持适当距离（几十厘米外辐射量可忽略不计）`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '美国FDA', url: 'https://www.fda.gov/' },
      { name: '科普中国', url: 'https://www.kepuchina.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '辐射安全'
  },

  // ==================== 疫苗类 ====================
  {
    id: 'rumor_006',
    keywords: ['疫苗', '自闭症', 'MMR', '疫苗接种'],
    queryPatterns: [
      '接种疫苗会导致自闭症吗',
      '疫苗会引起自闭症',
      'MMR疫苗和自闭症',
      '疫苗副作用自闭症'
    ],
    verdict: VerdictType.FALSE,
    summary: '疫苗导致自闭症已被超过25项大规模研究完全证伪，是医学史上危害最大的骗局之一。',
    detailedExplanation: `疫苗导致自闭症是医学界公认的危害最大的健康谣言之一：

骗局起源：
- 1998年Wakefield在《柳叶刀》发表论文声称MMR疫苗与自闭症有关
- 该论文于2011年被完全撤回
- Wakefield被吊销行医执照，其研究被证实是欺诈
- 研究背后存在利益冲突（ Wakefield 正在申请麻疹疫苗专利）

大量证伪研究：
- 超过25项涉及超过100万名儿童的研究
- 结论一致：疫苗与自闭症之间不存在因果关系
- 包括《柳叶刀》本身的多项后续研究

危害：
- 导致欧美多地疫苗接种率下降
- 麻疹等可预防疾病发病率上升
- 儿童因可预防疾病死亡或残疾

权威机构一致结论：
- 美国国家医学研究院（IOM）
- 美国CDC
- WHO
- 英国国家医疗服务体系（NHS）
均确认疫苗是安全的，疫苗与自闭症无关`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '美国CDC', url: 'https://www.cdc.gov/' },
      { name: '《柳叶刀》', url: 'https://www.thelancet.com/' },
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '疫苗'
  },

  // ==================== 营养饮食类 ====================
  {
    id: 'rumor_007',
    keywords: ['八杯水', '饮水', '每天八杯水', '喝水量'],
    queryPatterns: [
      '每天喝八杯水真的健康吗',
      '一天要喝多少水',
      '八杯水规则',
      '饮水过量'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '"8杯水"并非科学标准，饮水量需根据个人体重、活动量、气候等综合考虑。',
    detailedExplanation: `"8杯水"（8x8规则）起源于1945年某食物与营养委员会的建议，但被严重误读：

科学建议：
- 美国国家科学院建议：成年男性约3.7升/天（含食物水分），女性约2.7升/天
- 直接喝水量大约是总量的一半左右
- 需求量因人而异，取决于：
  · 体重（每公斤约需30-40ml）
  · 活动量（运动需额外补充）
  · 气候（炎热多汗需增加）
  · 健康状况（某些疾病需限制）

需要注意的误区：
- 饮水过多（超过肾脏处理能力）可能导致低钠血症
- 肾功能、心功能不全的患者需遵医嘱限制饮水
- 食物中也含有大量水分（水果约80-90%，汤类60-80%）

正确做法：
- 口渴时及时补充
- 不要刻意强迫自己喝固定量的水
- 观察尿液颜色（淡黄色为佳）
- 特殊人群（运动员、孕妇、老人）需个性化调整`,
    sources: [
      { name: '美国国家医学院', url: 'https://www.nationalacademies.org/' },
      { name: '梅奥诊所', url: 'https://www.mayoclinic.org/' },
      { name: '中国营养学会', url: 'http://www.cnsoc.org/' }
    ],
    verifiedAt: '2026-01-25',
    category: '营养饮食'
  },
  {
    id: 'rumor_008',
    keywords: ['维生素C', '感冒', '预防感冒', '维C'],
    queryPatterns: [
      '维生素C可以预防感冒吗',
      '吃维C能预防感冒',
      '感冒了吃维生素C有用吗',
      '维C和感冒的关系'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '维生素C对普通人群预防感冒效果有限，仅对特定人群有轻微作用。',
    detailedExplanation: `维生素C预防感冒是流传甚广的说法，但研究结论与大众认知有差距：

Cochrane系统评价结论：
- 对普通成年人：维生素C不能预防普通感冒
- 对已感冒的人群：只能略微缩短病程（约8%）
- 对感冒症状严重程度无显著影响

唯一证实的有效场景：
- 极端体能压力人群（如马拉松运动员、滑雪者）
- 可降低约50%的感冒风险
- 普通人群无此效果

关于治疗感冒：
- 维生素C不是感冒治疗药物
- 感冒是自限性疾病，通常一周左右自愈
- 多喝水、充分休息才是关键
- 细菌性感冒需就医，可能需要抗生素

过量服用的风险：
- 长期大量服用（>2000mg/天）可能导致肾结石
- 腹泻等消化道症状
- 建议通过水果蔬菜摄入天然维C，而非补剂`,
    sources: [
      { name: 'Cochrane图书馆', url: 'https://www.cochrane.org/' },
      { name: '美国国立卫生研究院', url: 'https://www.nih.gov/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '营养饮食'
  },
  {
    id: 'rumor_009',
    keywords: ['咖啡', '生长发育', '长高', '儿童咖啡因'],
    queryPatterns: [
      '喝咖啡会抑制生长发育吗',
      '咖啡会影响长高吗',
      '儿童能喝咖啡吗',
      '青少年喝咖啡的害处'
    ],
    verdict: VerdictType.FALSE,
    summary: '适量咖啡因摄入对儿童和青少年的生长发育没有负面影响。',
    detailedExplanation: `咖啡影响生长发育是常见的担忧，但科学证据并不支持这一说法：

权威机构结论：
- 美国儿科学会（AAP）明确表示：适量咖啡因对儿童青少年生长发育无影响
- 梅奥诊所同样认为咖啡因摄入与生长发育无直接关联

咖啡因的实际影响：
- 主要影响睡眠质量和时长（间接影响生长激素分泌）
- 可能暂时性升高心率和血压
- 可能导致焦虑、不安等情绪波动
- 食欲可能略有下降（但非生长发育的直接原因）

关于长高的科学事实：
- 身高主要取决于遗传因素（60-80%）
- 生长激素在睡眠时分泌最旺盛
- 营养、运动、疾病等因素也有影响
- 与咖啡因摄入无直接关系

建议：
- 儿童和青少年每日咖啡因摄入不超过100mg（约1杯咖啡）
- 避免下午和晚上摄入咖啡因
- 优先选择牛奶、果汁等更健康的饮品`,
    sources: [
      { name: '美国儿科学会', url: 'https://www.aap.org/' },
      { name: '梅奥诊所', url: 'https://www.mayoclinic.org/' },
      { name: '中国营养学会', url: 'http://www.cnsoc.org/' }
    ],
    verifiedAt: '2026-01-25',
    category: '营养饮食'
  },

  // ==================== 生活习惯类 ====================
  {
    id: 'rumor_010',
    keywords: ['睡姿', '心脏', '左侧睡', '压迫心脏'],
    queryPatterns: [
      '左侧睡觉会压迫心脏吗',
      '哪种睡姿对心脏不好',
      '心脏不好怎么睡',
      '睡姿影响心脏吗'
    ],
    verdict: VerdictType.FALSE,
    summary: '睡姿对健康人的心脏没有显著影响，左侧卧位是某些人群的推荐睡姿。',
    detailedExplanation: `关于睡姿压迫心脏的说法是误解：

心脏的位置与保护：
- 心脏位于胸腔纵隔内
- 前面有胸骨、肋骨保护
- 睡姿不会直接"压迫"心脏
- 心脏外围有心包膜等结构支撑

各睡姿的医学评价：
- 仰卧位：适合大部分人，可减少面部压迫
- 左侧卧位：对健康人完全安全
  · 孕妇推荐左侧卧位（减轻子宫对血管的压迫）
  · 胃食管反流患者推荐左侧卧位
- 右侧卧位：同样安全，对某些心脏病患者更舒适

特殊人群的睡姿建议：
- 心力衰竭患者：半卧位减轻呼吸困难，而非固定某侧
- 睡眠呼吸暂停患者：侧卧位可能有帮助
- 孕妇：中晚期避免仰卧

对健康人来说，选择舒适、能睡好的姿势即可，无需过度担心压迫心脏。`,
    sources: [
      { name: '美国心脏协会', url: 'https://www.heart.org/' },
      { name: '梅奥诊所', url: 'https://www.mayoclinic.org/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '生活习惯'
  },
  {
    id: 'rumor_011',
    keywords: ['阿司匹林', '心脏病', '预防', '心血管'],
    queryPatterns: [
      '阿司匹林可以预防心脏病发作吗',
      '每天吃阿司匹林预防心脏病',
      '阿司匹林能软化血管吗',
      '阿司匹林保健用法'
    ],
    verdict: VerdictType.TRUE,
    summary: '阿司匹林对特定高危人群确实有心血管预防作用，但需在医生指导下使用。',
    detailedExplanation: `阿司匹林预防心血管疾病是经过证实的医学事实，但有严格的适用人群：

 USPSTF 建议（美国预防服务工作组）：
- 50-59岁且心血管疾病风险≥10%的成年人
- 可考虑每日低剂量阿司匹林（81mg）预防心脏病和结直肠癌
- 必须没有出血风险增加的因素
- 需要医患共同决策

2019年后指南更新：
- ACC/AHA指南修订建议不再常规用于一级预防
- 仅高危人群在医生指导下使用
- 获益与出血风险需要个体化评估

重要警示：
- 阿司匹林是药物，不是保健品
- 自行长期服用有出血风险（消化道、脑出血）
- 必须经医生评估后才能使用
- 有胃溃疡、血小板功能障碍、正在抗凝治疗者禁用

正确理解：
- 已有心血管疾病的患者（二级预防）：阿司匹林利大于弊
- 无心血管病史的 健康人（一级预防）：需评估风险后决定
- 切忌自行购药服用`,
    sources: [
      { name: '美国预防服务工作组', url: 'https://www.uspreventiveservicestaskforce.org/' },
      { name: '美国心脏协会', url: 'https://www.heart.org/' },
      { name: '中华医学会心血管病学分会', url: 'http://www.csc.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '心血管'
  },
  {
    id: 'rumor_012',
    keywords: ['输液', '通血管', '预防心脑血管', '输液保养'],
    queryPatterns: [
      '输液可以疏通血管吗',
      '定期输液能预防心脑血管疾病吗',
      '输液保养血管',
      '输液冲血管'
    ],
    verdict: VerdictType.FALSE,
    summary: '定期输液疏通血管没有科学依据，反而可能带来健康风险。',
    detailedExplanation: `"输液通血管"是广泛流传的误区，尤其在老年人群中：

医学事实：
- 血管粥样硬化是长期形成的斑块，输液无法"冲掉"
- 没有任何药物可以在短时间内改变动脉粥样硬化进程
- 血栓形成后，溶栓药物需要在医院ICU监护下使用，有严格适应症

盲目输液的风险：
- 输液反应（寒战、发热、过敏性休克）
- 感染风险（输液穿刺部位）
- 心力衰竭患者大量输液可能加重心脏负担
- 肾病患者输液需严格控制

预防心脑血管疾病的正确方式：
- 控制血压、血糖、血脂
- 戒烟限酒
- 均衡饮食、适量运动
- 定期体检
- 遵医嘱规范用药
- 已在服用他汀类药物者不应擅自停药

特别提醒：
- 任何"输液保养"的说法都应咨询专科医生
- 急诊溶栓是另一回事，需严格评估
- 慢性病管理靠日常习惯，不是靠定期输液`,
    sources: [
      { name: '中华医学会心血管病学分会', url: 'http://www.csc.org.cn/' },
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' },
      { name: '国家卫健委', url: 'http://www.nhc.gov.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '心脑血管'
  },
  {
    id: 'rumor_013',
    keywords: ['输液', '感冒', '感冒输液好得快', '静脉注射'],
    queryPatterns: [
      '感冒了输液好得快吗',
      '感冒需要输液吗',
      '输液治疗感冒',
      '感冒输液有必要吗'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '普通感冒通常不需要输液，输液不仅无益还可能带来风险。',
    detailedExplanation: `感冒输液是常见的过度医疗行为：

普通感冒的特点：
- 普通感冒是自限性疾病，通常5-7天自愈
- 无论是口服还是输液，感冒的病程长短差不多
- 目前没有针对普通感冒的特效药

感冒治疗原则：
- 多喝水、多休息
- 对症治疗（退烧、止咳、化痰等）
- 病毒性感冒使用抗病毒药物（如奥司他韦）需在医生指导下

输液的适用情况：
- 严重脱水（呕吐、腹泻导致）
- 无法进食或口服药物
- 合并严重细菌感染需要静脉抗生素
- 原有基础疾病导致病情严重

盲目输液的风险：
- 输液反应
- 静脉炎
- 过敏反应
- 长期反复输液损伤血管
- 交叉感染风险

WHO 的观点：
- 感冒不应常规使用静脉输液
- 过度输液是中国医疗的严重问题之一
- 各国都在推动合理用药`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '国家卫健委', url: 'http://www.nhc.gov.cn/' },
      { name: '中华医学会', url: 'https://www.cma.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '感冒'
  },

  // ==================== 中医传统类 ====================
  {
    id: 'rumor_014',
    keywords: ['食物相克', '螃蟹柿子', '相克食物', '饮食禁忌'],
    queryPatterns: [
      '食物相克是真的吗',
      '螃蟹和柿子一起吃会中毒吗',
      '哪些食物不能一起吃',
      '食物相克的科学解释'
    ],
    verdict: VerdictType.FALSE,
    summary: '食物相克缺乏科学依据，现代营养学不认可这一说法。',
    detailedExplanation: `"食物相克"是传统饮食观念，但缺乏科学支持：

科学角度分析：
- 人体的消化系统能够处理各种食物组合
- 胃液的pH值约1.5-3.5，强酸环境下大部分化学反应都会被破坏
- 营养素之间的相互作用在正常饮食范围内影响甚微

典型案例解析：
- 螃蟹+柿子：传言会生成砒霜。实际上，柿子中的鞣酸和螃蟹中的蛋白质可能形成沉淀，但剂量远达不到中毒水平。有少数人大量食用后出现消化不良，这不是中毒。
- 菠菜+豆腐：传言会形成草酸钙。实际上，草酸钙不能被人体吸收，反而减少了草酸的吸收。
- 维生素C+虾：传言会产生砒霜。需要一次性摄入上百公斤虾才能达到中毒剂量。

真正的食物安全问题：
- 食物过敏（海鲜、花生等）
- 食物不耐受（乳糖不耐受）
- 食物污染（变质、未煮熟）
- 特定疾病饮食禁忌（肾病限蛋白等）

建议：
- 饮食多样化、均衡化
- 关注食品安全，而非食物搭配
- 过敏体质者注意特定食物`,
    sources: [
      { name: '中国营养学会', url: 'http://www.cnsoc.org/' },
      { name: '科普中国', url: 'https://www.kepuchina.cn/' },
      { name: '中国互联网联合辟谣平台', url: 'http://www.piyao.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '食品安全'
  },
  {
    id: 'rumor_015',
    keywords: ['中医', '坐月子', '科学', '传统'],
    queryPatterns: [
      '坐月子是迷信吗',
      '坐月子的科学依据',
      '产后如何科学坐月子',
      '传统坐月子的误区'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '传统坐月子有些做法有科学依据，有些则是误区，需区别对待。',
    detailedExplanation: `关于坐月子的科学分析：

有科学依据的传统做法：
- 产后休息：确实需要，怀孕和分娩对体能消耗大
- 避免重体力劳动：子宫需要时间恢复
- 均衡营养：哺乳需要额外营养支持
- 会阴护理：预防感染

缺乏科学依据甚至有害的做法：
- 一个月不洗头不洗澡：增加感染风险，不卫生
- 门窗紧闭不通风：室内空气浑浊，易生病
- 大补特补：热量过剩，可能引发胰腺炎
- 不能吃蔬菜水果：便秘、营养不均衡
- 长期卧床：增加血栓风险

科学坐月子建议：
- 保持个人卫生，可以洗头洗澡（注意保暖）
- 适度活动，促进恢复
- 均衡饮食，蔬菜水果都要吃
- 室内通风，每天至少2次
- 保持心情愉悦
- 42天左右复查

文化理解：
- 传统坐月子的某些做法源于历史条件限制
- 古代没有现代卫生条件，产后感染是重大威胁
- 应取其精华，去其糟粕`,
    sources: [
      { name: '中华医学会围产医学分会', url: 'http://www.cma.org.cn/' },
      { name: '中国营养学会', url: 'http://www.cnsoc.org/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '孕产'
  },

  // ==================== 环境类 ====================
  {
    id: 'rumor_016',
    keywords: ['wifi辐射', 'wifi致癌', '辐射危害', '睡觉关wifi'],
    queryPatterns: [
      'WiFi辐射对身体有害吗',
      'WiFi辐射会致癌吗',
      '睡觉时要不要关WiFi',
      'WiFi辐射对人体的危害'
    ],
    verdict: VerdictType.FALSE,
    summary: 'WiFi辐射是非电离辐射，属于安全范围，不会致癌。',
    detailedExplanation: `WiFi辐射致癌是常见的"辐射恐惧"：

辐射类型区分：
- 电离辐射（X射线、伽马射线）：高能量，能破坏DNA，有确定的致癌风险
- 非电离辐射（WiFi、手机、微波炉）：低能量，不能破坏DNA
- WiFi工作频率约2.4GHz，功率极低（约0.1瓦）

科学事实：
- WiFi辐射强度远低于国际非电离辐射防护委员会（ICNIRP）的安全限值
- 我国执行的限值比国际标准更严格
- 生活中的WiFi辐射量级不会对人体产生任何已知影响

相关研究：
- WHO评估结论：没有证据表明WiFi辐射对健康产生不良影响
- 多项流行病学研究未发现WiFi使用与癌症风险增加的相关性
- WiFi在正常使用距离（约1-2米）外的辐射量微乎其微

理性看待：
- 辐射存在于我们生活的环境中（阳光、手机、基站等）
- 天然本底辐射是正常的，不需要恐惧
- 应关注的是电离辐射防护（如X光检查时的铅衣）
- 非电离辐射无需过度防护`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '国际非电离辐射防护委员会', url: 'https://www.icnirp.org/' },
      { name: '国家电磁辐射防护中心', url: 'http://www.ncmr.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '辐射安全'
  },
  {
    id: 'rumor_017',
    keywords: ['甲醛', '白血病', '儿童白血病', '甲醛致癌'],
    queryPatterns: [
      '甲醛会导致白血病吗',
      '甲醛和白血病的关系',
      '装修甲醛危害',
      '儿童白血病甲醛'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '甲醛是1类致癌物，但装修甲醛导致白血病缺乏直接证据，需要理性看待。',
    detailedExplanation: `关于甲醛与白血病的关系需要科学分析：

世界卫生组织分类：
- 甲醛被IARC列为1类致癌物（对人类确定致癌）
- 证据主要来自于职业暴露（甲醛工厂工人）
- 但日常生活暴露与白血病的关系尚不明确

装修甲醛与白血病：
- 目前没有确凿证据表明装修甲醛直接导致白血病
- 白血病病因复杂，涉及遗传、环境、病毒感染等多因素
- 苯系物（如苯）是更明确的血液系统致癌物，装修中应更关注

甲醛的危害是真实的：
- 刺激性：眼睛红痒、咽喉不适、咳嗽
- 过敏反应：皮疹、呼吸困难
- 长期吸入可能导致慢性呼吸道疾病
- 儿童和孕妇对甲醛更敏感

正确应对：
- 选择环保材料，从源头减少甲醛
- 通风是最有效的去除方法（至少通风3-6个月）
- 可辅助使用活性炭、空气净化器
- 选择专业机构检测，不轻信简易检测仪
- 避免过度恐慌，但也不应完全忽视`,
    sources: [
      { name: '世界卫生组织', url: 'https://www.who.int/' },
      { name: '中国疾病预防控制中心', url: 'http://www.chinacdc.cn/' },
      { name: '国家室内车内环境及环保产品质量监督检验中心', url: 'http://www.cietc.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '环境健康'
  },

  // ==================== 儿童类 ====================
  {
    id: 'rumor_018',
    keywords: ['儿童性早熟', '激素', '食物激素', '发育'],
    queryPatterns: [
      '哪些食物会导致儿童性早熟',
      '性早熟和饮食有关吗',
      '反季节水果导致性早熟',
      '食物激素危害'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '性早熟原因复杂，单纯怪罪某类食物过于简单，需综合分析。',
    detailedExplanation: `关于儿童性早熟与食物的关系：

性早熟的成因分析：
- 女童8岁前、男童9岁前出现第二性征称为性早熟
- 原因包括：中枢性性早熟、外周性性早熟、部分性性早熟
- 约80-90%的女童性早熟是特发性的（无明确病因）
- 男孩性早熟更需重视，可能有器质性病变

关于食物中的激素：
- 植物激素（如乙烯利）用于催熟水果，对人体无活性
- 动物激素（如瘦肉精）在正规渠道肉类中是严格检测的
- 蜂王浆、燕窝等可能含微量激素，但不足以导致性早熟
- 养殖鱼类、禽类中的激素有残留标准，正规购买风险可控

真正需要关注的风险因素：
- 肥胖：脂肪组织分泌雌激素，是性早熟的重要风险因素
- 环境内分泌干扰物：塑化剂、双酚A等（主要来源是容器、包装）
- 过度营养：加速生长发育进程
- 心理因素：儿童读物、媒体中的性暗示

建议：
- 均衡饮食，避免过度进补
- 控制体重，增加运动
- 避免使用塑料容器盛装热食
- 如发现性早熟迹象，及时就医评估`,
    sources: [
      { name: '中华医学会儿科学分会内分泌遗传代谢学组', url: 'http://www.cma.org.cn/' },
      { name: '中国疾病预防控制中心', url: 'http://www.chinacdc.cn/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '儿童健康'
  },
  {
    id: 'rumor_019',
    keywords: ['儿童微量元素', '检测', '缺钙', '营养不良'],
    queryPatterns: [
      '儿童需要做微量元素检测吗',
      '孩子头发黄是缺微量元素吗',
      '微量元素检测有用吗',
      '如何判断儿童营养状况'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '卫健委早在2013年就明确禁止非诊断治疗需要的儿童常规微量元素检测。',
    detailedExplanation: `关于儿童微量元素检测的官方立场：

政策明确：
- 2013年国家卫计委通知：各级各类医疗机构不得对儿童进行常规微量元素检测
- 检测仅适用于诊断需要，不是健康体检项目
- 盲目检测容易造成过度干预

为什么不能常规检测？
- 微量元素在血液中含量极微，受影响因素多
- 检测结果波动大，不能反映真实营养状况
- 静脉血检测相对准确，但手指血误差大
- 头发检测更是缺乏科学依据

真正需要关注的指标：
- 血红蛋白（是否贫血）
- 25-羟基维生素D（反映维生素D状态）
- 生长曲线（综合发育指标）

真正缺乏微量元素的症状：
- 缺铁：面色苍白、乏力、食欲下降
- 缺锌：食欲不振、反复感染、生长发育迟缓
- 缺钙：佝偻病（多见于维生素D缺乏）

正确做法：
- 1岁以内母乳喂养的婴儿补充维生素D
- 合理添加辅食，保持营养均衡
- 出现症状及时就医，由医生判断是否需要检测
- 拒绝商业化的"微量元素检测"陷阱`,
    sources: [
      { name: '国家卫健委', url: 'http://www.nhc.gov.cn/' },
      { name: '中华医学会儿科学分会', url: 'http://www.cma.org.cn/' },
      { name: '中国营养学会', url: 'http://www.cnsoc.org/' }
    ],
    verifiedAt: '2026-01-25',
    category: '儿童健康'
  },

  // ==================== 慢性病类 ====================
  {
    id: 'rumor_020',
    keywords: ['糖尿病', '逆转', '治愈', '停药'],
    queryPatterns: [
      '糖尿病可以逆转吗',
      '糖尿病能治愈吗',
      '2型糖尿病逆转',
      '糖尿病停药'
    ],
    verdict: VerdictType.MISLEADING,
    summary: '目前糖尿病无法根治，但早期2型糖尿病通过强化生活方式干预可能实现缓解。',
    detailedExplanation: `关于糖尿病能否治愈或逆转：

目前医学的共识：
- 1型糖尿病：胰岛β细胞被自身免疫破坏，需终身胰岛素治疗，无法逆转
- 2型糖尿病：无法"根治"，但可以"缓解"

"缓解"的定义（2021年ADA共识）：
- 停用降糖药物至少3个月
- HbA1c < 6.5%
- 需持续的生活方式管理，否则可能复发

什么样的患者有希望缓解？
- 病程较短（<5年）
- 肥胖（BMI>25）
- 胰岛功能尚存（C肽阳性）
- 非自身免疫性糖尿病

缓解的方法：
- 显著减重（通常需减重10-15%以上）
- 极低热量饮食或代谢手术
- 强化生活方式干预
- 必须在专业医生团队指导下进行

重要警示：
- 停药必须在医生评估后进行
- 即使缓解，也要定期监测血糖
- 缓解不等于治愈，复胖后血糖会再次升高
- 打着"根治糖尿病"旗号的保健品、中药都是骗局

糖尿病管理的正确态度：
- 把它当作一种需要长期管理的慢性病
- 配合医生，规范用药
- 健康饮食、适量运动、控制体重
- 定期复查，预防并发症`,
    sources: [
      { name: '中华医学会糖尿病学分会', url: 'http://www.cds.org.cn/' },
      { name: '美国糖尿病协会', url: 'https://diabetes.org/' },
      { name: '丁香医生', url: 'https://www.dxy.com/' }
    ],
    verifiedAt: '2026-01-25',
    category: '慢性病'
  },
  {
    id: 'rumor_021',
    keywords: ['高血压', '根治', '治愈', '偏方'],
    queryPatterns: [
      '高血压可以根治吗',
      '高血压能治愈吗',
      '降压药要吃一辈子吗',
      '高血压偏方'
    ],
    verdict: VerdictType.FALSE,
    summary: '原发性高血压无法根治，需要长期综合管理，包括药物和生活方式干预。',
    detailedExplanation: `关于高血压能否根治：

医学事实：
- 原发性高血压（约占95%）目前无法根治
- 继发性高血压（5%）如果找到并解除病因，可能治愈
- 所有声称"根治高血压"的保健品、偏方都是骗局

高血压管理的目标：
- 维持血压在目标范围（一般<140/90mmHg，老年人可适当放宽）
- 保护心、脑、肾等靶器官
- 降低心脑血管事件风险

规范治疗的重要性：
- 不按时服药会导致血压波动，危害更大
- 降压药不会"成瘾"或"耐药"
- 血压控制稳定后，可在医生指导下调整方案
- 自行停药可能导致血压反跳、危机生命

生活方式的干预：
- 限盐（<6g/天）
- 减重（BMI<24）
- 规律运动（每周150分钟中等强度）
- 戒烟限酒
- 保持心态平和

关于降压保健品：
- 没有任何保健品可以替代降压药
- 中药的降压效果有限，不能单用来治疗高血压
- 某些"纯天然"产品可能添加了廉价降压药成分，反而更危险

正确态度：
- 高血压是可防可控的慢性病
- 科学管理可以和正常人一样生活
- 讳疾忌医或听信偏方只会延误病情`,
    sources: [
      { name: '中国高血压联盟', url: 'http://www.bhli.org.cn/' },
      { name: '国家心血管病中心', url: 'http://www.nccd.org.cn/' },
      { name: '中华医学会心血管病学分会', url: 'http://www.csc.org.cn/' }
    ],
    verifiedAt: '2026-01-25',
    category: '慢性病'
  }
];

// ==================== 查询接口 ====================

export interface SearchResult {
  entry: RumorEntry;
  matchType: 'exact' | 'keyword' | 'pattern';
  matchScore: number;
}

/**
 * 在谣言库中搜索匹配的内容
 * @param query 用户输入的查询文本
 * @returns 匹配结果，按相关度排序
 */
export function searchRumorDatabase(query: string): SearchResult[] {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const normalizedQuery = query.trim().toLowerCase();
  const results: SearchResult[] = [];

  for (const entry of RUMOR_DATABASE) {
    let matchScore = 0;
    let matchType: 'exact' | 'keyword' | 'pattern' = 'keyword';

    // 1. 精确匹配 queryPatterns（权重最高）
    for (const pattern of entry.queryPatterns) {
      const normalizedPattern = pattern.toLowerCase();
      if (normalizedPattern === normalizedQuery) {
        matchScore = 100;
        matchType = 'exact';
        break;
      }
      if (normalizedPattern.includes(normalizedQuery) || normalizedQuery.includes(normalizedPattern)) {
        matchScore = Math.max(matchScore, 80);
        matchType = 'pattern';
      }
    }

    // 2. 关键词匹配
    if (matchScore < 80) {
      for (const keyword of entry.keywords) {
        const normalizedKeyword = keyword.toLowerCase();
        if (normalizedQuery.includes(normalizedKeyword) || normalizedKeyword.includes(normalizedQuery)) {
          matchScore = Math.max(matchScore, 60);
          matchType = 'keyword';
          break;
        }
      }
    }

    if (matchScore > 0) {
      results.push({ entry, matchType, matchScore });
    }
  }

  // 按匹配分数降序排列
  return results.sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * 获取谣言库统计信息
 */
export function getDatabaseStats() {
  const categories = new Set(RUMOR_DATABASE.map(e => e.category));
  const verdicts = RUMOR_DATABASE.reduce((acc, e) => {
    acc[e.verdict] = (acc[e.verdict] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    totalCount: RUMOR_DATABASE.length,
    categories: categories.size,
    categoryList: Array.from(categories),
    verdicts
  };
}

/**
 * 获取所有谣言条目
 */
export function getAllRumors(): RumorEntry[] {
  return RUMOR_DATABASE;
}

/**
 * 根据ID获取谣言
 */
export function getRumorById(id: string): RumorEntry | undefined {
  return RUMOR_DATABASE.find(e => e.id === id);
}

export { RUMOR_DATABASE };
