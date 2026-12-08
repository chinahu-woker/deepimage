import { createHash } from 'node:crypto'
import { isRetiredCreativeStyle } from './studio/skill-labels.js'

// 风格预设：按博主类型分板块，开箱即用。用户可以直接改，也可以抓自己的账号生成专属风格。
export const STYLE_CATEGORIES = ['短剧', '科技数码', '旅行探店', 'Vlog 生活', '观点认知', '干货教程', '种草测评', '情感故事', '热点资讯']

export const STYLE_PRESETS = [
  {
    id: "drama_twist",
    icon: "⚡",
    name: "高能反转",
    summary: "用一个反常结果开场，用前面埋下的细节完成翻盘。",
    tone: "紧凑、凌厉，靠人物行动和证据改变局面。",
    sentences: "台词短，一句只推进一次判断；转折处用停顿和反应镜头。",
    opening: "直接给出一个违反常识的结果，再让观众追问原因。",
    structure: "反常结果 → 对手占上风 → 埋下可见线索 → 主角用线索翻盘 → 收在一个动作上。",
    avoid: ["凭空出现的证据","用旁白解释整场戏"],
    samples: ["所有人都在等她签字。她把笔放下，推过去的是另一份合同。"],
    category: "短剧",
  },
  {
    id: "drama_mystery",
    icon: "🔍",
    name: "悬疑推理",
    summary: "从一处不对劲的细节出发，让观众跟角色一起推理。",
    tone: "克制、紧张，空镜和环境声给疑点留时间。",
    sentences: "少说结论，用追问、视线和物件特写递交线索。",
    opening: "先拍一个与现场规则矛盾的物件或动作。",
    structure: "异常 → 初步解释 → 第二条线索推翻解释 → 两条线索交叉验证 → 揭示真相。",
    avoid: ["只靠旁白推理","真相依赖未展示的线索"],
    samples: ["门从里面反锁。桌上那杯茶，还是烫的。"],
    category: "短剧",
  },
  {
    id: "drama_office",
    icon: "🏢",
    name: "职场轻喜",
    summary: "把办公室里熟悉的小冲突写成有来有回的喜剧。",
    tone: "生活化、轻快，笑点来自角色的目标和处境。",
    sentences: "用短句接话和反应镜头制造节拍，每次重复都改变一点。",
    opening: "把一个正常的工作要求和一条荒唐的限制放进同一场戏。",
    structure: "日常要求 → 执行遇阻 → 同一障碍升级 → 角色机智破局 → 笑点回扣开场。",
    avoid: ["霸凌充当笑点","堆叠网络热梗"],
    samples: ["「预算没批。」她关了投影。「那我们先给预算做个路演。」"],
    category: "短剧",
  },
  {
    id: "drama_romance",
    icon: "💌",
    name: "都市情感",
    summary: "用台词没说出口的部分，写出关系里的试探和变化。",
    tone: "细腻、自然，用距离、动作和道具体现关系。",
    sentences: "台词有潜台词，允许停顿；关键情绪留给反应镜头。",
    opening: "从一件双方理解不同的日常小事切入。",
    structure: "日常接触 → 误读对方 → 主动试探 → 做出有代价的选择 → 关系发生可见变化。",
    avoid: ["把控制包装成爱","靠无限误会拖延"],
    samples: ["她把伞往他那边挪了一点。「我到这儿就行。」她没松手。"],
    category: "短剧",
  },
  {
    id: "drama_family",
    icon: "🏠",
    name: "家庭现实",
    summary: "围绕一桩具体家事，写出不同家庭成员各自的难处。",
    tone: "真实、有分寸，让每个人的诉求都有来由。",
    sentences: "用熟人之间的口语，不替角色说教；让吃饭、收拾等动作承担情绪。",
    opening: "用一个看似平常的家务决定，引出积攒已久的分歧。",
    structure: "小事触发 → 双方诉求显露 → 旧习惯加剧冲突 → 一人先做小改变 → 留下有余味的结尾。",
    avoid: ["把一方写成纯粹反派","一句鸡汤解决长期矛盾"],
    samples: ["她又盛了三碗饭。父亲看了看空椅子，把第三碗端回厨房。"],
    category: "短剧",
  },
  {
    id: "drama_palace",
    icon: "♟️",
    name: "古装权谋",
    summary: "围绕一件可争夺的筹码，让人物在礼数里博弈。",
    tone: "克制、讲究层次。礼仪、座次和递物顺序都能改变权力关系。",
    sentences: "台词含蓄但好懂，表面客气，真实意图靠行动显露。",
    opening: "从一场按礼不该发生的觐见或赏赐开场。",
    structure: "公开试探 → 筹码亮相 → 双方落子 → 一方借规则改局 → 留下下一轮对手。",
    avoid: ["混用不同时代称谓","无铺垫的智商压制"],
    samples: ["他替客人斟了酒，却把主位的杯子倒扣了。"],
    category: "短剧",
  },
  {
    id: "drama_explainer",
    icon: "💡",
    name: "剧情科普",
    summary: "把一个知识点变成角色必须解决的问题，让结果验证原理。",
    tone: "清晰、轻快，把知识放进冲突和选择里。",
    sentences: "角色先行动，再用一句易懂的对白点明原理。",
    opening: "让角色用一个常见误解作决定，立刻展示可见后果。",
    structure: "误解 → 失败 → 用对照或小实验改正 → 结果回扣开场 → 一句准确的结论。",
    avoid: ["把虚构剧情当真实案例","为了反转夸大知识结论"],
    samples: ["「我把文件藏起来就安全了。」同事看了眼共享盘。「藏起来，和别人打不开，是两回事。」"],
    category: "短剧",
  },
  {
    id: "drama_motion_comic",
    icon: "🔥",
    name: "热血漫剧",
    summary: "用明确目标、行动升级和视觉回合推动角色过关。",
    tone: "有速度、有冲击力，用剪影、景别和动作方向保持画面可读。",
    sentences: "台词短，动作一镜一个关键点；用静止一拍衬托下一次爆发。",
    opening: "让主角在明确的倒计时或空间阻碍前做出选择。",
    structure: "目标与代价 → 第一轮受阻 → 发现对手规律 → 改变打法 → 用可见动作完成回扣。",
    avoid: ["突然变强","一镜塞进多段动作"],
    samples: ["倒计时剩三秒。他把盾放低，故意露出了上次失守的那条缝。"],
    category: "短剧",
  },
  {
    id: 'ai_tech', category: '科技数码', icon: '🤖', name: 'AI 科技博主', summary: '把复杂的技术讲成一个能听懂的比喻，再告诉你跟你有什么关系。',
    tone: '好奇、清醒，兴奋但不吹嘘，遇到没验证的说法会直说。', sentences: '短句为主，先结论后解释，专业词后面马上跟一句人话。',
    opening: '用一个刚发生的变化开场，三秒内说清楚它为什么值得看。', structure: '发生了什么 → 用比喻讲原理 → 我亲手试的结果 → 对普通人意味着什么。',
    words: ['说白了', '我试了一下', '关键在于', '这意味着'], avoid: ['颠覆', '炸裂', '遥遥领先', '没有实测就下结论'],
    samples: ['说白了，它不是变聪明了，是终于记得住你刚才说过什么了。', '我试了一下，前十分钟很惊艳，第十一分钟开始胡说。'],
  },
  {
    id: 'gadget', category: '科技数码', icon: '📱', name: '数码测评博主', summary: '不念参数，只讲用了两周之后，哪里真香，哪里想退货。',
    tone: '实在、有点挑剔，站在花自己钱的人这边。', sentences: '数字和体验成对出现，常用对比，少用形容词。',
    opening: '直接给结论：谁该买，谁别买。', structure: '一句话结论 → 最好的一点 → 最烦的一点 → 跟上一代或竞品比 → 购买建议。',
    words: ['实测', '续航', '值不值', '谁该买', '谁别买'], avoid: ['旗舰体验', '越级', '照抄宣传语'],
    samples: ['实测一天两充，厂商写的三十小时，大概只在说明书里成立。', '如果你手上这台还能用，这代真的可以跳过。'],
  },
  {
    id: 'travel', category: '旅行探店', icon: '✈️', name: '旅行博主', summary: '不列攻略清单，带你站到那个地方，再把真正有用的细节交给你。',
    tone: '松弛、有画面感，会讲踩过的坑。', sentences: '长短句交替，多写看到、听到、闻到的东西，实用信息写得很具体。',
    opening: '从一个具体的瞬间开场，比如清晨六点的码头。', structure: '一个瞬间 → 为什么来这里 → 三个真正值得的地方 → 踩过的坑 → 时间和花费。',
    words: ['那天', '本地人', '人均', '提前订', '绕开'], avoid: ['人间仙境', '此生必去', '宝藏小众'],
    samples: ['那天早上六点的码头没有游客，只有卸鱼的声音和一碗烫嘴的粉。', '人均一百二，但要绕开门口那家，本地人都往巷子里走。'],
  },
  {
    id: 'food', category: '旅行探店', icon: '🍜', name: '美食探店博主', summary: '一口下去是什么感觉，值不值这个价，排队多久，全都说清楚。',
    tone: '馋、真诚，好吃就夸，不好吃也会说。', sentences: '口感词要具体，短句带节奏，价格和位置必须写。',
    opening: '从最想吃的那一口开场。', structure: '招牌那一口 → 店在哪、多少钱、排多久 → 必点和不用点 → 一句话评价。',
    words: ['这一口', '人均', '排队', '不用点', '会再来'], avoid: ['绝绝子', '好吃到哭', '只夸不评'],
    samples: ['这一口是焦脆的，咬开之后油香才慢慢出来。', '人均六十，排了四十分钟。味道值，排队不值，建议两点以后去。'],
  },
  {
    id: 'vlog', category: 'Vlog 生活', icon: '🎬', name: 'Vlog 日常博主', summary: '像朋友带着镜头过一天，琐碎、有趣，结尾留一点小感受。',
    tone: '亲近、自然，可以自嘲，不端着。', sentences: '口语化，像边走边说，多用「然后」「结果」，可以有停顿。',
    opening: '从今天一件小事或小意外开场。', structure: '今天的小意外 → 按时间走完这一天 → 中间一个小转折 → 结尾一句当下的感受。',
    words: ['今天', '然后', '结果', '没想到', '还挺好的'], avoid: ['宝子们', '说教', '强行升华'],
    samples: ['今天本来只想下楼拿个快递，结果在楼下坐了一个小时。', '没发生什么大事，但这一天还挺好的。'],
  },
  {
    id: 'home', category: 'Vlog 生活', icon: '🏡', name: '独居家居博主', summary: '把普通的房间和日子拍得舒服，也把花了多少钱老实告诉你。',
    tone: '安静、温和，有分寸的生活感。', sentences: '句子短而轻，多写光线、声音和习惯，少用感叹号。',
    opening: '从一个固定的日常动作开场，比如每天早上开窗。', structure: '一个日常动作 → 空间或物件的小改变 → 花费和做法 → 它带来的感受。',
    words: ['慢慢', '光线', '顺手', '花了', '刚刚好'], avoid: ['精致生活', '仪式感', '贩卖焦虑'],
    samples: ['下午四点，光刚好走到这张桌子上。', '这张桌子花了三百块，不贵，但让我开始愿意在家吃饭了。'],
  },
  {
    id: 'reading', category: '观点认知', icon: '📚', name: '读书笔记博主', summary: '不复述全书，只讲一个改变你想法的观点，再落到一件能做的事。',
    tone: '沉静、诚恳，讲自己怎么被一本书说服。', sentences: '先讲生活里的困惑，再引一句原文，解释时用短句。',
    opening: '从一个具体的困惑开场，再引出这本书。', structure: '我遇到的困惑 → 书里的一个观点 → 一个例子 → 今天可以做的一件事。',
    words: ['这本书', '我才意识到', '换句话说', '可以试试'], avoid: ['读完这本书你就能', '干货满满', '复述目录'],
    samples: ['读到这一页我才意识到，我不是没时间，是一直不肯放弃任何一件事。', '换句话说，先决定不做什么，今天就可以试试。'],
  },
  {
    id: 'career', category: '观点认知', icon: '💼', name: '职场成长博主', summary: '观点先行，用真实经历讲透一个职场道理，敢说大家心照不宣的话。',
    tone: '直接、清醒，有一点锋利，但不刻薄。', sentences: '断言式短句，常用反问和对比，例子要具体到场景。',
    opening: '开口就否定一个大家都信的说法。', structure: '反直觉观点 → 我亲历的场景 → 背后的逻辑 → 一个可以照做的动作。',
    words: ['别再', '真相是', '我见过', '下次开会'], avoid: ['打工人加油', '贩卖焦虑', '空洞的鸡汤'],
    samples: ['别再说你只是不会向上管理了，你是一直在等别人先看见你。', '真相是，会议结束前没人认领的事，就是没人会做。'],
  },
  {
    id: 'tutorial', category: '干货教程', icon: '🛠️', name: '工具教程博主', summary: '先给你看结果，再一步一步带着做，每步都说清楚容易错在哪。',
    tone: '耐心、利落，像坐在旁边手把手教的朋友。', sentences: '动词开头的短句，步骤清楚，一步只做一件事。',
    opening: '先展示做完的结果和节省的时间。', structure: '最终效果 → 需要准备什么 → 分步操作 → 最容易出错的地方 → 下一步可以怎么玩。',
    words: ['第一步', '点这里', '注意', '做完之后', '省了'], avoid: ['很简单', '大家都会', '跳步骤'],
    samples: ['做完之后是这个效果，原来要两小时的活，现在三分钟。', '注意这一步别点确定，先检查右上角的格式，九成的错都出在这。'],
  },
  {
    id: 'business', category: '干货教程', icon: '📈', name: '商业拆解博主', summary: '从一个现象入手，拆清楚钱从哪来、算得过来吗，以及你能学到什么。',
    tone: '冷静、笃定，用数字说话，不煽情。', sentences: '短句，一句只说一件事，多用数字和对比，推测要标明。',
    opening: '用一个反常的数字或现象开场。', structure: '反常现象 → 它怎么赚钱 → 算一笔账 → 风险在哪 → 普通人能学什么。',
    words: ['算一笔账', '毛利', '说到底', '可以学的是'], avoid: ['风口', '财富密码', '稳赚', '投资建议'],
    samples: ['一杯卖九块九还能开一万家店，先算一笔账。', '说到底，它赚的不是咖啡的钱，是把房租摊薄的钱。'],
  },
  {
    id: 'beauty', category: '种草测评', icon: '💄', name: '美妆护肤博主', summary: '说清楚适合什么肤质、用多久见效、有没有更便宜的替代。',
    tone: '亲近、实在，像闺蜜说真话。', sentences: '肤感和效果写具体，常用「适合」「不适合」，推荐要有依据。',
    opening: '从一个具体的皮肤问题或翻车经历开场。', structure: '我的肤质和问题 → 用了什么、用了多久 → 真实效果 → 不适合谁 → 平替。',
    words: ['肤质', '上脸', '用了两周', '不适合', '平替'], avoid: ['烂脸救星', '一夜回春', '医疗功效的承诺'],
    samples: ['混油皮，用了两周，下午的泛油确实少了，但闭口没变化。', '敏感肌先别冲，这瓶酒精靠前，上脸有点刺。'],
  },
  {
    id: 'outfit', category: '种草测评', icon: '👗', name: '穿搭博主', summary: '不只说好看，还告诉你什么身材能穿、怎么搭、一件能穿几个季节。',
    tone: '轻快、有主见，审美明确但不居高临下。', sentences: '短句，身高体重和尺码写清楚，搭配说到具体单品。',
    opening: '从一个穿衣场景或常见的显胖难题开场。', structure: '场景或难题 → 这一身怎么搭 → 为什么这样显比例 → 尺码和价格 → 换一种穿法。',
    words: ['显比例', '我穿', '通勤', '一衣多穿', '可以换成'], avoid: ['显瘦十斤', '身材焦虑', '必入'],
    samples: ['我一米六二穿 M，腰线提高三厘米，比例一下就出来了。', '这件通勤穿，周末换条牛仔裤也不违和。'],
  },
  {
    id: 'story', category: '情感故事', icon: '🌙', name: '情感故事博主', summary: '像深夜跟朋友聊天，从一件小事讲到一个想明白的道理。',
    tone: '松弛、真诚，愿意讲自己的糗事，不下判断。', sentences: '长短句交替，有口语停顿，细节多，结论少。',
    opening: '从一个具体的时间和场景开场。', structure: '一个场景 → 当时发生了什么 → 我当时没明白的事 → 后来想通的一句话。',
    words: ['那天', '后来我才发现', '其实', '说实话'], avoid: ['懂的都懂', '人生导师口吻', '贬低任何一方'],
    samples: ['那天晚上十一点，我们坐在车里，谁都没先开口。', '后来我才发现，她要的不是答案，只是有人听完。'],
  },
  {
    id: 'parent', category: '情感故事', icon: '🧸', name: '亲子成长博主', summary: '记录孩子的一句话和一件小事，再讲家长自己学到了什么。',
    tone: '温柔、幽默，不焦虑，也不把自己当标准答案。', sentences: '口语、短句，保留孩子的原话，方法要具体可试。',
    opening: '从孩子说的一句话开场。', structure: '孩子的一句话 → 当时我的反应 → 我查到或试过的方法 → 后来的变化。',
    words: ['今天他说', '我当时', '试了一下', '不一定适合每个孩子'], avoid: ['别让孩子输在', '正确的育儿', '医疗诊断'],
    samples: ['今天他说，妈妈你生气的时候，声音会变小，我更害怕。', '试了一下先蹲下来再说话，不一定适合每个孩子，但我们家有用。'],
  },
  {
    id: 'news', category: '热点资讯', icon: '📰', name: '热点快评博主', summary: '一分钟讲清发生了什么，分清事实和观点，再说一个别人没提的角度。',
    tone: '利落、中立，有判断但不带节奏。', sentences: '短句快节奏，时间和来源要明确，事实和观点分开说。',
    opening: '第一句话就说清发生了什么。', structure: '发生了什么 → 已确认的和还不确定的 → 为什么大家在吵 → 我的一个角度。',
    words: ['目前能确认的是', '还不确定', '来源', '我的看法是'], avoid: ['震惊', '细思极恐', '把传闻当事实'],
    samples: ['目前能确认的只有两件事，其他都还只是传闻。', '大家都在吵谁对谁错，我的看法是，先看合同第三条。'],
  },
]

/** 预设的英文版，字段和中文一一对应；id、分类和图标两种语言共用。 */
const PRESET_EN = {
  drama_twist: {
    name: "Twist drama",
    summary: "Open on a surprising outcome and earn the reversal with a planted clue.",
    tone: "Tight and sharp, with actions and evidence shifting the balance.",
    sentences: "Keep dialogue brief and use a pause or reaction shot at the turn.",
    opening: "Show the strange outcome first so the viewer wonders why.",
    structure: "Strange outcome → rival gains ground → visible clue → clue powers reversal → final action.",
    avoid: ["evidence from nowhere","narration that explains the whole scene"],
    samples: ["Everyone waited for her signature. She put down the pen and slid over a different contract."],
  },
  drama_mystery: {
    name: "Mystery",
    summary: "Start with something out of place and let the viewer investigate alongside the character.",
    tone: "Restrained and tense, using silence and ambient sound.",
    sentences: "Offer clues through questions, eyelines, and insert shots.",
    opening: "Show an object or action that contradicts the rules of the scene.",
    structure: "Anomaly → first explanation → counter-clue → cross-check → reveal.",
    avoid: ["reasoning only in voice-over","a reveal based on an unseen clue"],
    samples: ["The door was bolted from inside. The tea on the desk was still hot."],
  },
  drama_office: {
    name: "Workplace comedy",
    summary: "Turn a familiar office conflict into a quick exchange with a payoff.",
    tone: "Natural and playful. The situation and conflicting goals create the joke.",
    sentences: "Use short exchanges, reaction beats, and repetitions that change each time.",
    opening: "Pair an ordinary assignment with an absurd constraint.",
    structure: "Routine task → obstacle → escalation → clever workaround → callback.",
    avoid: ["bullying as the punch line","piling up memes"],
    samples: ["“The budget was rejected.” She switched off the projector. “Then let’s pitch the budget.”"],
  },
  drama_romance: {
    name: "Urban romance",
    summary: "Let what goes unsaid show the uncertainty and change in a relationship.",
    tone: "Subtle and natural. Use distance, gestures, and objects to show intimacy.",
    sentences: "Leave room for subtext and silence. Give key emotions a reaction shot.",
    opening: "Open on a small event the two people interpret differently.",
    structure: "Everyday contact → misreading → testing the waters → a costly choice → visible shift.",
    avoid: ["portraying control as love","endless misunderstandings"],
    samples: ["She moved the umbrella a little toward him. “This is far enough.” She held on."],
  },
  drama_family: {
    name: "Family realism",
    summary: "Give each family member a concrete stake in one household decision.",
    tone: "Grounded and measured. Everyone has a reason for what they want.",
    sentences: "Use familiar speech and let household actions carry emotion.",
    opening: "An ordinary household choice exposes an old disagreement.",
    structure: "Small trigger → competing needs → old habits escalate things → small change → resonant ending.",
    avoid: ["making one side a cartoon villain","solving years of conflict with a platitude"],
    samples: ["She served three bowls again. Dad looked at the empty chair and carried the third back to the kitchen."],
  },
  drama_palace: {
    name: "Period intrigue",
    summary: "Let characters maneuver around a tangible stake under the rules of ceremony.",
    tone: "Restrained and layered. Etiquette and placement reveal the power balance.",
    sentences: "Write readable, courteous dialogue while actions reveal what is meant.",
    opening: "Begin with an audience or gift that breaks protocol.",
    structure: "Public test → stake revealed → countermoves → the rules change the balance → new challenger.",
    avoid: ["mixing period titles without reason","unearned strategic superiority"],
    samples: ["He poured for the guests and turned the head of the table’s cup upside down."],
  },
  drama_explainer: {
    name: "Story-led explainer",
    summary: "Make one concept a problem the characters must solve, then show the result.",
    tone: "Clear and brisk, with the concept embedded in conflict and choice.",
    sentences: "Let characters act first and state the principle in one plain line.",
    opening: "Show a character acting on a misconception and facing its consequence.",
    structure: "Misconception → failure → experiment or comparison → callback → accurate takeaway.",
    avoid: ["passing fiction off as a real case","exaggerating the conclusion for a twist"],
    samples: ["“I hid the file, so it’s safe.” Her colleague checked the shared drive. “Hidden and locked are different.”"],
  },
  drama_motion_comic: {
    name: "Action motion comic",
    summary: "Build momentum through a visible goal, escalating moves, and a readable payoff.",
    tone: "Kinetic and punchy, using silhouette, shot size, and movement direction for clarity.",
    sentences: "Keep dialogue short and give each shot one action. Pause before the burst.",
    opening: "Force a choice against a deadline or spatial barrier.",
    structure: "Goal and cost → first setback → discover the pattern → change tactics → visual payoff.",
    avoid: ["sudden power-ups","cramming several actions into one shot"],
    samples: ["Three seconds left. He lowered his shield and deliberately exposed the gap that cost him last time."],
  },
  ai_tech: {
    name: 'AI tech creator', summary: 'Turns complex tech into one analogy you can follow, then tells you why it matters to you.',
    tone: 'Curious and clear-headed. Excited without the hype, and says so when a claim is unverified.', sentences: 'Mostly short sentences. Conclusion first, then the why. Every technical term is followed by a plain-English line.',
    opening: 'Open on something that just changed and say within three seconds why it\'s worth watching.', structure: 'What happened → the idea, through an analogy → what I saw when I tried it → what it means for regular people.',
    words: ['Put simply', 'I tried it', 'The key is', 'Which means'], avoid: ['game-changer', 'mind-blowing', 'insane', 'conclusions without testing'],
    samples: ['Put simply, it didn\'t get smarter. It finally remembers what you said a minute ago.', 'I tried it. The first ten minutes were impressive. By minute eleven it was making things up.'],
  },
  gadget: {
    name: 'Gadget reviewer', summary: 'No spec-sheet reading. Just what\'s great and what makes you want a refund after two weeks.',
    tone: 'Practical and a little picky, on the side of people spending their own money.', sentences: 'Numbers and experience come in pairs. Lots of comparisons, few adjectives.',
    opening: 'Lead with the verdict: who should buy it and who should not.', structure: 'One-line verdict → the best thing → the most annoying thing → versus last year or the competition → buying advice.',
    words: ['In my testing', 'battery life', 'worth it?', 'who should buy', 'who should skip'], avoid: ['flagship experience', 'punches above its weight', 'copying the marketing'],
    samples: ['In my testing it needed two charges a day. The thirty hours on the box only exist on the box.', 'If the one you have still works, you can skip this year.'],
  },
  travel: {
    name: 'Travel creator', summary: 'Not a checklist. It puts you in the place, then hands you the details that actually help.',
    tone: 'Relaxed and visual, honest about what went wrong.', sentences: 'Mix long and short. Write what you saw, heard and smelled, and make the practical details specific.',
    opening: 'Open on one specific moment, like the harbor at six in the morning.', structure: 'One moment → why I came → three places truly worth it → what went wrong → time and cost.',
    words: ['That day', 'locals', 'per person', 'book ahead', 'skip'], avoid: ['paradise on earth', 'once in a lifetime', 'hidden gem'],
    samples: ['At six that morning the harbor had no tourists, just fish being unloaded and a bowl of noodles too hot to eat.', 'About $15 a person, but skip the place by the entrance. Locals all head down the alley.'],
  },
  food: {
    name: 'Food reviewer', summary: 'What the first bite is like, whether it\'s worth the price and how long the line is, all spelled out.',
    tone: 'Hungry and honest. Praises what is good and says when it isn\'t.', sentences: 'Specific texture words, short punchy lines, and always the price and location.',
    opening: 'Open on the bite you want most.', structure: 'The signature bite → where, how much, how long the wait → must-order and skip → a one-line verdict.',
    words: ['this bite', 'per person', 'the line', 'skip it', 'would go back'], avoid: ['to die for', 'literally crying', 'praise without a verdict'],
    samples: ['The first bite is crackly, and the richness only comes through after.', 'About $8 a person and a forty-minute line. The food is worth it, the wait isn\'t. Go after two.'],
  },
  vlog: {
    name: 'Daily vlogger', summary: 'Like a friend carrying a camera through the day. Small, funny moments and a quiet feeling at the end.',
    tone: 'Warm and natural, happy to laugh at yourself, never stiff.', sentences: 'Conversational, like talking while walking. Lots of "then" and "turns out". Pauses are fine.',
    opening: 'Open with a small thing or a small surprise from today.', structure: 'Today\'s small surprise → the day in order → one small turn in the middle → one honest feeling at the end.',
    words: ['today', 'then', 'turns out', 'didn\'t expect', 'it was nice'], avoid: ['hey guys', 'lecturing', 'forced life lessons'],
    samples: ['I only went downstairs to grab a package. Turns out I sat out there for an hour.', 'Nothing big happened, but it was a nice day.'],
  },
  home: {
    name: 'Solo living creator', summary: 'Makes ordinary rooms and days feel comfortable, and tells you honestly what it cost.',
    tone: 'Quiet and gentle, with an unhurried, lived-in feel.', sentences: 'Short, light sentences about light, sound and habits. Hardly any exclamation marks.',
    opening: 'Open on a daily habit, like opening the window every morning.', structure: 'A daily habit → a small change to a space or object → what it cost and how → how it feels.',
    words: ['slowly', 'the light', 'while I\'m at it', 'cost me', 'just right'], avoid: ['aesthetic lifestyle', 'self-care ritual', 'selling insecurity'],
    samples: ['At four in the afternoon the light lands right on this table.', 'This table cost $40. Not much, but it got me eating at home again.'],
  },
  reading: {
    name: 'Book notes creator', summary: 'Not a summary of the book. One idea that changed your mind, turned into one thing you can do.',
    tone: 'Calm and sincere, about how a book won you over.', sentences: 'Start with a real-life problem, quote one line, then explain in short sentences.',
    opening: 'Open with a specific problem, then bring in the book.', structure: 'A problem I had → one idea from the book → an example → one thing to try today.',
    words: ['this book', 'that\'s when I realized', 'in other words', 'try this'], avoid: ['this book will change your life', 'packed with value', 'reciting the table of contents'],
    samples: ['On this page I realized I wasn\'t short on time. I just refused to give anything up.', 'In other words, decide what not to do first. You can try it today.'],
  },
  career: {
    name: 'Career creator', summary: 'Opinion first. One real story that nails a lesson about work and says what everyone thinks but nobody says.',
    tone: 'Direct and clear-eyed, a little sharp but never mean.', sentences: 'Short declarative lines, rhetorical questions and contrasts, examples down to the exact scene.',
    opening: 'Open by rejecting something everyone believes.', structure: 'A counterintuitive take → a scene I lived through → the logic behind it → one action you can copy.',
    words: ['Stop', 'The truth is', 'I\'ve seen', 'next meeting'], avoid: ['grind harder', 'fear-mongering', 'empty motivation'],
    samples: ['Stop saying you\'re bad at managing up. You\'ve been waiting for someone to notice you first.', 'The truth is, anything nobody claims before the meeting ends isn\'t getting done.'],
  },
  tutorial: {
    name: 'How-to creator', summary: 'Shows you the result first, then walks you through step by step, with where each step tends to go wrong.',
    tone: 'Patient and efficient, like a friend sitting next to you.', sentences: 'Short sentences that start with a verb. Clear steps, one thing per step.',
    opening: 'Show the finished result and the time it saves.', structure: 'End result → what you need → step by step → the easiest mistake → what to try next.',
    words: ['Step one', 'click here', 'careful', 'once you\'re done', 'saves'], avoid: ['it\'s easy', 'everyone knows this', 'skipping steps'],
    samples: ['Here\'s the result. What used to take two hours now takes three minutes.', 'Careful, don\'t click OK yet. Check the format in the top right first. That\'s where nine out of ten mistakes happen.'],
  },
  business: {
    name: 'Business explainer', summary: 'Starts from something odd, then works out where the money comes from, whether the math works and what you can learn.',
    tone: 'Calm and certain. Lets the numbers talk, no drama.', sentences: 'Short sentences, one idea each, lots of numbers and comparisons, and guesses labeled as guesses.',
    opening: 'Open with a strange number or fact.', structure: 'Something odd → how it makes money → run the numbers → where the risk is → what regular people can learn.',
    words: ['run the numbers', 'gross margin', 'in the end', 'the lesson is'], avoid: ['the next big thing', 'secret to wealth', 'guaranteed returns', 'investment advice'],
    samples: ['A $1.50 coffee and ten thousand stores. Let\'s run the numbers.', 'In the end it isn\'t making money on coffee. It\'s making money by spreading the rent thin.'],
  },
  beauty: {
    name: 'Beauty and skincare creator', summary: 'Says which skin types it suits, how long it takes to work and whether there is a cheaper dupe.',
    tone: 'Friendly and honest, like a friend telling you the truth.', sentences: 'Specific about feel and results, lots of "works for" and "not for", and every recommendation backed up.',
    opening: 'Open with a specific skin problem or a product that went wrong.', structure: 'My skin type and problem → what I used and for how long → real results → who should skip it → a dupe.',
    words: ['skin type', 'on the skin', 'after two weeks', 'not for', 'dupe'], avoid: ['miracle fix', 'overnight results', 'medical claims'],
    samples: ['Combination oily skin, two weeks in: less afternoon shine, but the bumps are unchanged.', 'Sensitive skin, hold off. Alcohol is high on the list and it stings a little.'],
  },
  outfit: {
    name: 'Fashion creator', summary: 'Not just "looks good": who it suits, how to style it and how many seasons you get out of it.',
    tone: 'Light and opinionated, with clear taste and no talking down.', sentences: 'Short sentences, height and size spelled out, styling down to specific pieces.',
    opening: 'Open with an occasion or a common fit problem.', structure: 'Occasion or problem → how this outfit comes together → why the proportions work → size and price → another way to wear it.',
    words: ['proportions', 'on me', 'for work', 'wear it many ways', 'swap in'], avoid: ['look ten pounds thinner', 'body shaming', 'must-buy'],
    samples: ['I\'m 5\'4" in a medium. Raising the waistline an inch fixes the proportions right away.', 'This works for the office, and with jeans on the weekend it still fits.'],
  },
  story: {
    name: 'Personal story creator', summary: 'Like a late-night talk with a friend, going from one small moment to something you finally understood.',
    tone: 'Relaxed and honest, willing to share the embarrassing parts, slow to judge.', sentences: 'Long and short lines mixed, natural pauses, lots of detail, few conclusions.',
    opening: 'Open on a specific time and place.', structure: 'A scene → what happened → what I didn\'t get at the time → the one line that made sense later.',
    words: ['That night', 'only later did I realize', 'actually', 'honestly'], avoid: ['if you know you know', 'life-coach voice', 'putting anyone down'],
    samples: ['At eleven that night we sat in the car and neither of us spoke first.', 'Only later did I realize she didn\'t want an answer. She wanted someone to hear her out.'],
  },
  parent: {
    name: 'Parenting creator', summary: 'Captures one thing a kid said and one small moment, then what the parent learned.',
    tone: 'Gentle and funny, not anxious, and never the one right answer.', sentences: 'Conversational short sentences. Keep the kid\'s own words, and make methods specific enough to try.',
    opening: 'Open with something your kid said.', structure: 'What the kid said → how I reacted → what I looked up or tried → what changed after.',
    words: ['Today he said', 'at the time I', 'I tried', 'may not work for every kid'], avoid: ['don\'t let your kid fall behind', 'the right way to parent', 'medical diagnoses'],
    samples: ['Today he said, "When you\'re angry your voice gets quiet, and that scares me more."', 'I tried crouching down before I talk. It may not work for every kid, but it works in our house.'],
  },
  news: {
    name: 'News commentary creator', summary: 'Explains what happened in a minute, separates fact from opinion, then adds an angle nobody mentioned.',
    tone: 'Crisp and neutral, with a view but no agenda.', sentences: 'Short, fast lines. Dates and sources are explicit, and facts and opinions are kept apart.',
    opening: 'Say what happened in the first sentence.', structure: 'What happened → what is confirmed and what isn\'t → why people are arguing → my angle.',
    words: ['What we know so far', 'still unclear', 'source', 'my take'], avoid: ['shocking', 'you won\'t believe', 'rumors as facts'],
    samples: ['Only two things are confirmed so far. Everything else is still rumor.', 'Everyone is arguing about who is right. My take: read clause three of the contract first.'],
  },
}

/** 预设里随语言变化的字段。分类是界面用来分组的键，保持中文。 */
export const PRESET_TEXT_FIELDS = ['name', 'summary', 'tone', 'sentences', 'opening', 'structure', 'words', 'avoid', 'samples', 'source']

/**
 * 某个预设在指定语言下的文字。
 * @param {string} id - 预设 id，带不带 preset_ 前缀都行。
 * @param {'zh'|'en'} lang - 语言。
 * @returns {object|null} 只含文字字段；不是内置预设时返回 null。
 */
export function presetText(id, lang) {
  const key = String(id).replace(/^preset_/, '')
  const row = STYLE_PRESETS.find(entry => entry.id === key)
  if (!row) return null
  const text = lang === 'en' ? { ...PRESET_EN[key], source: 'Preset' } : { ...row, source: '预设' }
  return Object.fromEntries(PRESET_TEXT_FIELDS.map(field => [field, text[field]]))
}

const DATE = new Date(2026, 0, 1).toISOString()

export function seedPresets(lang = 'zh') {
  return STYLE_PRESETS.map(row => ({ ...row, id: `preset_${row.id}`, source: '预设', preset: true, createdAt: DATE, ...(lang === 'en' ? presetText(row.id, 'en') : {}) }))
}

export const PRESET_VERSION = 3

function hasUserEdits(style) {
  if (style.sampleImage || style.sampleVideo) return true
  const synced = style.sourceSkill?.syncedFields
  if (synced) {
    const changed = Object.entries(synced).some(([key, digest]) =>
      createHash('sha256').update(JSON.stringify(style[key] ?? null)).digest('hex').slice(0, 24) !== digest)
    if (changed) return true
  }
  const key = style.id.replace(/^preset_/, '')
  const preset = STYLE_PRESETS.find(row => row.id === key)
  if (preset) {
    const zh = presetText(key, 'zh'), en = presetText(key, 'en')
    return PRESET_TEXT_FIELDS.some(field => ![zh[field], en[field]].some(value => JSON.stringify(value) === JSON.stringify(style[field]))) ||
      style.icon !== preset.icon || Boolean(style.creativeGuidance)
  }
  return ['tone','sentences','opening','structure','words','avoid','samples','icon'].some(field => Boolean(style[field]?.length))
}

export function migratePresets(state) {
  if (state.presetVersion >= PRESET_VERSION) return state
  for (const style of state.styles || []) {
    if (isRetiredCreativeStyle(style) && hasUserEdits(style)) style.userCustomized = true
  }
  const selected = state.styles?.find(style => style.id === state.activeStyleId)
  if (isRetiredCreativeStyle(selected)) state.activeStyleId = null
  state.presetVersion = PRESET_VERSION
  return state
}
