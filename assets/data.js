/* ============================================================
 * 年会项目组 · 推进工作台 —— 基础数据模板
 * 数据来源：2024 财年状元港教育集团年度颁奖盛典
 *   · 《年度颁奖盛典流程》
 *   · 《年会上半场主持稿》《年会下半场主持稿》
 * 时间（dur）以分钟计，未在文档中明确的为按主持稿篇幅估算，均可在界面中调整。
 * ============================================================ */
window.NH_TEMPLATE = (function () {
  var stages = [
    { id: 'prep',  name: '会前筹备', sub: 'T-1 · 进场与彩排', dateOff: -1, start: '14:00', limit: '21:30' },
    { id: 'main',  name: '主会场',   sub: '颁奖盛典',        dateOff: 0,  start: '08:30', limit: '14:00' },
    { id: 'night', name: '晚宴场',   sub: '盛典之夜',        dateOff: 0,  start: '18:00', limit: '22:30' }
  ];

  /* ---- 环节：每个 stage 一条时间线，时间 = 阶段起始 + 顺序累加 ---- */
  var segments = {
    prep: [
      { t: '进场 · 物料清点交接', type: '筹备', dur: 50, owner: '场务组 · 崔老师', co: '统筹组', st: 'todo', note: '按物料清单逐项交接：证书 / 奖品 / 奖杯 / 旗子 / 台卡 / 签到物料；缺件当场登记补位。' },
      { t: '奖品摆放与数量核对', type: '筹备', dur: 45, owner: '礼仪组 · 左震宏', co: '礼仪 8 名', st: 'todo', note: '打印获奖名单，按奖项与发放顺序清点、摆放，避免上台遗漏或错发。' },
      { t: '签到墙搭建 · 展架布置', type: '筹备', dur: 45, owner: '场务组', co: '新媒体', st: 'todo', note: '签到墙、签到笔、举手牌、汽车 KT 板、KA 校区授牌、易拉宝与展架。' },
      { t: '设备调试 · 话筒与大屏', type: '技术', dur: 45, owner: '技术组', co: '—', st: 'todo', note: '4 支话筒 + 备用电池；两台电脑接入大屏；翻页笔、备用音频线。' },
      { t: 'PPT 联排检查', type: '技术', dur: 45, owner: '技术组 · PPT 播放', co: '主持组', st: 'todo', note: '音乐时长与音量、动画顺序、排版、错别字；完成备份（U 盘 + 云端各一份）。' },
      { t: '主持人串词对稿', type: '内容', dur: 40, owner: '主持组 A/B/C/D', co: '郑老师', st: 'todo', note: '上下半场串词过稿，核对颁奖嘉宾、获奖名单读音与顺序。' },
      { t: '礼仪培训', type: '人员', dur: 30, owner: '礼仪组 · 左震宏', co: '—', st: 'todo', note: '引导动线、托盘手势、奖品按发放顺序摆放、授牌配合。' },
      { t: '全流程彩排 · 第一遍', type: '彩排', dur: 60, owner: '全体', co: '统筹组', st: 'todo', note: 'PPT + 主持 + 音乐 + 颁奖动线完整走一遍，标记卡点。' },
      { t: '全流程彩排 · 第二遍', type: '彩排', dur: 45, owner: '全体', co: '统筹组', st: 'todo', note: '修正后复核，掐表记录各环节实际用时，回填到本工作台。' },
      { t: '复盘 · 场地封存', type: '筹备', dur: 15, owner: '统筹组 · 杨老师', co: '—', st: 'todo', note: '确认次日物品封存、钥匙与责任人，关闭大屏与音响电源。' }
    ],
    main: [
      { t: '签到入场 · 暖场', type: '仪式', dur: 30, owner: '礼仪组', co: '新媒体', st: 'todo', note: '签到墙留影、引导入座、手机统一收纳（无手机会议）；大屏循环播放暖场视频。' },
      { t: '第一项 · 主持人开场', type: '串场', dur: 5, owner: '主持组 A/B/C/D', co: '—', st: 'todo', note: '四人合诵开场，宣布「年度颁奖盛典」正式开始，预告全天流程。' },
      { t: '第二项 · 董事长致辞', type: '致辞', dur: 5, owner: '董事长', co: '—', st: 'todo', note: '文档明确 5 分钟。' },
      { t: '第三项 · 各校区团队展示', type: '仪式', dur: 15, owner: '杨老师', co: '10 校区 + 4 战区', st: 'todo', note: '按开业顺序：铜山→云龙→泉山→奥体→贾汪→矿大→鼓楼→经开→沛县→总部；再一至四战区；杨老师集团展示。队名 + 口号，提前演练。' },
      { t: '颁奖 · Q3 专业考琅琊榜', type: '颁奖', dur: 28, owner: '主持组', co: '杨成成、李战战、赵晓琳、王旋、葛彧硕', st: 'todo', note: '语文 / 数学 / 英语 / 物理 / 化学逐科颁发，各科第三→第二→第一名，第一名留步感言。' },
      { t: '颁奖 · Q4 专业考琅琊榜', type: '颁奖', dur: 28, owner: '主持组', co: '袁帅林、秦红莉、杨康、孙康、周珊珊', st: 'todo', note: '同上；李海洋四季度蝉联数学第一名，为「盖世无双」铺垫。' },
      { t: '特别奖 · 盖世无双', type: '颁奖', dur: 4, owner: '主持组', co: '段林峰', st: 'todo', note: '上半年摘双魁，四季度蝉联。' },
      { t: '颁奖 · 教学技能大赛', type: '颁奖', dur: 15, owner: '主持组', co: '赵秋艳、丁雪静、朱香、刘明俐、郑老师', st: 'todo', note: '优秀奖 → 三等奖「点石成金」→ 二等奖「润物无声」→ 一等奖「春风化雨」，一等奖感言。' },
      { t: '颁奖 · 成蹊奖（全年续费）', type: '颁奖', dur: 10, owner: '主持组', co: '郝振兴', st: 'todo', note: '第三 → 第二 → 第一名，第一名留步感言。' },
      { t: '颁奖 · 期中考进步率', type: '颁奖', dur: 32, owner: '主持组', co: '张钰、闫婷婷、魏倩、王玉婵、王军军、常艳男、杨倩倩、卞中秋、崔文利', st: 'todo', note: '优秀 80% / 卓越 90% / 巅峰 100%（优秀、巅峰分两批）；百优伯乐；期末 100% 喊战（每校区 2 块举手牌）。' },
      { t: '颁奖 · 一树百获（课时生产）', type: '颁奖', dur: 15, owner: '主持组', co: '林苗、周和悦', st: 'todo', note: '第 10–4 名集体颁发，前三甲逐一介绍后颁发，第一名感言。' },
      { t: '颁奖 · 飞虎榜「虎啸长空」', type: '颁奖', dur: 10, owner: '主持组', co: '赵迎君', st: 'todo', note: '第三 → 第二 → 第一名，第一名感言。' },
      { t: '颁奖 · 鸾凤榜「凤舞九天」', type: '颁奖', dur: 10, owner: '主持组', co: '李晓凯', st: 'todo', note: '第三 → 第二 → 第一名，第一名感言。' },
      { t: '颁奖 · 璀璨阳光', type: '颁奖', dur: 8, owner: '主持组', co: '左震宏', st: 'todo', note: '独具慧眼 / 持筹握算 / 后方无忧 / 拍案叫绝，行政 4 人。' },
      { t: '中场休息', type: '休息', dur: 15, owner: '统筹组', co: '—', st: 'todo', note: '大屏切暖场视频或茶歇；主持人提醒返场时间。' },
      { t: '颁奖 · 文化之星', type: '颁奖', dur: 10, owner: '主持组', co: '杨老师、郑老师', st: 'todo', note: '按校区开业顺序 9 人，颁奖后代表发言。' },
      { t: '颁奖 · 年度最佳', type: '颁奖', dur: 25, owner: '主持组', co: '杨老师、郑老师', st: 'todo', note: '最佳 CCM / CRM / TRM / DOS / SD / 校区，依次颁奖并发言。' },
      { t: '颁奖 · 天道酬勤', type: '颁奖', dur: 5, owner: '主持组', co: '杨老师', st: 'todo', note: '马到成功 4 人，颁发并发言。' },
      { t: '第五项 · 天道酬勤（人员晋升）讲解', type: '致辞', dur: 15, owner: '杨老师', co: '—', st: 'todo', note: '讲解晋升通道与标准，指引来年方向。' },
      { t: '第六项 · 军令状', type: '仪式', dur: 25, owner: '主持组', co: '10 校区 + 4 战区 + 杨老师 / 郑老师', st: 'todo', note: '按开业顺序校区签署 → 一至四战区总监签署 → 杨老师、郑老师签署。' },
      { t: '第七项 · 结束语', type: '致辞', dur: 8, owner: '郑老师', co: '—', st: 'todo', note: '总结致辞，为盛会收尾。' },
      { t: '第八项 · 全体合影', type: '仪式', dur: 10, owner: '摄影组', co: '统筹组', st: 'todo', note: '分区站位，快速成片。' }
    ],
    night: [
      { t: '签到入场 · 暖场', type: '仪式', dur: 30, owner: '礼仪组', co: '新媒体', st: 'todo', note: '循环播放暖场视频，引导入场。' },
      { t: '高管开场舞《黑桃 A》', type: '表演', dur: 5, owner: '高管团队', co: '技术组', st: 'todo', note: '开场即高潮，灯光与音乐配合。' },
      { t: '主持人开场', type: '串场', dur: 4, owner: '主持组 A/B/C/D', co: '—', st: 'todo', note: '四人齐亮相，拉开晚宴序幕。' },
      { t: '嘉宾介绍', type: '仪式', dur: 5, owner: '主持组 A', co: '—', st: 'todo', note: '介绍出席领导与嘉宾。' },
      { t: '领导致辞', type: '致辞', dur: 8, owner: '杨老师', co: '—', st: 'todo', note: '晚宴致辞，回顾与展望。' },
      { t: '第一轮节目 · 4 个', type: '表演', dur: 20, owner: '节目组', co: '经开 / 云龙 / 贾汪 / 学员', st: 'todo', note: '《倔强》《我要拿高薪》《邮轮风云》《小美满》。' },
      { t: '第一轮颁奖 · 1–3 年服务贡献奖', type: '颁奖', dur: 18, owner: '主持组', co: '王季婷、秦红莉、薛婷、周珊珊、丁雪静、朱香、杨康、孙康', st: 'todo', note: '按一年 / 二年 / 三年分 4 批上台，每批 20 人左右。' },
      { t: '第一轮抽奖 · 幸运奖', type: '抽奖', dur: 8, owner: '主持组', co: '技术组', st: 'todo', note: '宣读规则，抽奖系统 / 抽奖箱，即时公布。' },
      { t: '第二轮节目 · 4 个', type: '表演', dur: 15, owner: '节目组', co: '—', st: 'todo', note: '《八方来财》《致爱丽丝》《世界这么大还是遇见你》《燃爆一整年》。' },
      { t: '第二轮颁奖 · 4–6 年服务贡献奖', type: '颁奖', dur: 10, owner: '主持组', co: '—', st: 'todo', note: '按年限分批上台。' },
      { t: '第二轮抽奖 · 三等奖', type: '抽奖', dur: 8, owner: '主持组', co: '技术组', st: 'todo', note: '—' },
      { t: '第三轮节目 · 3 个', type: '表演', dur: 15, owner: '节目组', co: '—', st: 'todo', note: '《社恐也疯狂》《甄嬛传之职场风波》《创意舞蹈 · 眉飞色舞》。' },
      { t: '第三轮颁奖 · 7–9 年服务贡献奖', type: '颁奖', dur: 8, owner: '主持组', co: '—', st: 'todo', note: '—' },
      { t: '第三轮抽奖 · 二等奖', type: '抽奖', dur: 8, owner: '主持组', co: '技术组', st: 'todo', note: '—' },
      { t: '第四轮节目 · 3 个', type: '表演', dur: 15, owner: '节目组', co: '—', st: 'todo', note: '《寄明月》《王子与灰姑娘》《舞林大会》。' },
      { t: '第四轮颁奖 · 10 年服务贡献奖', type: '颁奖', dur: 5, owner: '主持组', co: '—', st: 'todo', note: '十年功勋，全场致敬。' },
      { t: '第四轮抽奖 · 一等奖', type: '抽奖', dur: 8, owner: '主持组', co: '技术组', st: 'todo', note: '—' },
      { t: '第五轮节目 · 3 个', type: '表演', dur: 15, owner: '节目组', co: '—', st: 'todo', note: '《状元港快乐之南》《舞蹈串烧 · 饿狼传说 / 红高粱模特队》《水手的梦想》。' },
      { t: '第五轮抽奖 · 特等奖', type: '抽奖', dur: 8, owner: '主持组', co: '杨哲宇', st: 'todo', note: '压轴大奖。' },
      { t: '颁奖 · 节目创意奖', type: '颁奖', dur: 8, owner: '主持组', co: '郑颖磊', st: 'todo', note: '最佳创意 / 人气 / 歌曲 / 台风 / 活力 / 喜剧之王。' },
      { t: '特别鸣谢', type: '仪式', dur: 5, owner: '主持组', co: '统筹组', st: 'todo', note: '鸣谢演职人员与幕后团队。' },
      { t: '结束语', type: '致辞', dur: 4, owner: '主持组', co: '—', st: 'todo', note: '四主持合诵收尾。' },
      { t: '全体大合影', type: '仪式', dur: 10, owner: '摄影组', co: '统筹组', st: 'todo', note: '全员舞台合影。' }
    ]
  };

  /* ---- 奖项矩阵 ---- */
  var awards = [
    { t: 'Q3 专业考 · 琅琊榜', cat: '专业考', venue: 'main', slots: '5 学科 · 15 人', guests: '杨成成、李战战、赵晓琳、王旋、葛彧硕', dur: 28, st: 'todo', note: '语 / 数 / 英 / 物 / 化逐科颁发，各科第三→第二→第一名，第一名留步感言。' },
    { t: 'Q4 专业考 · 琅琊榜', cat: '专业考', venue: 'main', slots: '5 学科 · 18 人', guests: '袁帅林、秦红莉、杨康、孙康、周珊珊', dur: 28, st: 'todo', note: '同上；数学组李海洋四季度蝉联。' },
    { t: '盖世无双', cat: '特别奖', venue: 'main', slots: '1 人', guests: '段林峰', dur: 4, st: 'todo', note: '上、下半年双魁，四季度蝉联。' },
    { t: '教学技能大赛', cat: '教学技能', venue: 'main', slots: '优秀 5 · 三等 3 · 二等 2 · 一等 1', guests: '赵秋艳、丁雪静、朱香、刘明俐、郑老师', dur: 15, st: 'todo', note: '三等奖「点石成金」、二等奖「润物无声」、一等奖「春风化雨」。' },
    { t: '成蹊奖 · 全年续费', cat: '续费', venue: 'main', slots: '3 人', guests: '郝振兴', dur: 10, st: 'todo', note: '第三 → 第二 → 第一名，第一名感言。' },
    { t: '期中考进步率', cat: '进步率', venue: 'main', slots: '约 70 人', guests: '张钰、闫婷婷、魏倩、王玉婵、王军军、常艳男、杨倩倩、卞中秋、崔文利', dur: 32, st: 'todo', note: '优秀 80% / 卓越 90% / 巅峰 100%，含百优伯乐与期末 100% 喊战。' },
    { t: '一树百获 · 课时生产', cat: '课时', venue: 'main', slots: '10 人', guests: '林苗、周和悦', dur: 15, st: 'todo', note: '第 10–4 名集体颁发，前三甲单独介绍。' },
    { t: '飞虎榜 · 虎啸长空', cat: '年度榜', venue: 'main', slots: '3 人', guests: '赵迎君', dur: 10, st: 'todo', note: '年度业绩前三，第三→第二→第一名。' },
    { t: '鸾凤榜 · 凤舞九天', cat: '年度榜', venue: 'main', slots: '3 人', guests: '李晓凯', dur: 10, st: 'todo', note: '年度续费前三，第三→第二→第一名。' },
    { t: '璀璨阳光', cat: '行政', venue: 'main', slots: '4 人', guests: '左震宏', dur: 8, st: 'todo', note: '独具慧眼 / 持筹握算 / 后方无忧 / 拍案叫绝。' },
    { t: '文化之星', cat: '文化', venue: 'main', slots: '9 人', guests: '杨老师、郑老师', dur: 10, st: 'todo', note: '每校区 1 名，按开业顺序颁发。' },
    { t: '年度最佳 CCM', cat: '年度最佳', venue: 'main', slots: '1 人', guests: '杨老师', dur: 4, st: 'todo', note: '颁奖 + 简短感言。' },
    { t: '年度最佳 CRM', cat: '年度最佳', venue: 'main', slots: '1 人', guests: '杨老师', dur: 4, st: 'todo', note: '颁奖 + 简短感言。' },
    { t: '年度最佳 TRM', cat: '年度最佳', venue: 'main', slots: '1 人', guests: '郑老师', dur: 4, st: 'todo', note: '颁奖 + 简短感言。' },
    { t: '年度最佳 DOS', cat: '年度最佳', venue: 'main', slots: '1 人', guests: '郑老师', dur: 4, st: 'todo', note: '颁奖 + 简短感言。' },
    { t: '年度最佳 SD', cat: '年度最佳', venue: 'main', slots: '1 人', guests: '杨老师', dur: 4, st: 'todo', note: '颁奖 + 简短感言。' },
    { t: '年度最佳校区', cat: '年度最佳', venue: 'main', slots: '1 个校区', guests: '杨老师、郑老师', dur: 5, st: 'todo', note: '校长 + DOS 共同领奖发言。' },
    { t: '天道酬勤 · 马到成功', cat: '特别奖', venue: 'main', slots: '4 人', guests: '杨老师', dur: 5, st: 'todo', note: '颁奖并发言。' },
    { t: '1–3 年服务贡献奖', cat: '服务贡献', venue: 'night', slots: '约 120 人 · 分 4 批', guests: '王季婷、秦红莉、薛婷、周珊珊、丁雪静、朱香、杨康、孙康', dur: 18, st: 'todo', note: '按一年 / 二年 / 三年分批上台，每批配两名颁奖嘉宾。' },
    { t: '4–6 年服务贡献奖', cat: '服务贡献', venue: 'night', slots: '约 90 人', guests: '各部门负责人', dur: 10, st: 'todo', note: '按年限分批上台。' },
    { t: '7–9 年服务贡献奖', cat: '服务贡献', venue: 'night', slots: '约 50 人', guests: '各部门负责人', dur: 8, st: 'todo', note: '按年限分批上台。' },
    { t: '10 年服务贡献奖', cat: '服务贡献', venue: 'night', slots: '约 10 人', guests: '杨老师', dur: 5, st: 'todo', note: '十年功勋。' },
    { t: '节目创意奖', cat: '节目', venue: 'night', slots: '6 类', guests: '郑颖磊', dur: 8, st: 'todo', note: '最佳创意 / 人气 / 歌曲 / 台风 / 活力 / 喜剧之王。' },
    { t: '金话筒奖', cat: '会务', venue: 'night', slots: '4 人', guests: '李晓凯', dur: 0, st: 'todo', note: '四位主持人，随节目创意奖一并颁发。' },
    { t: '倾国倾城奖', cat: '会务', venue: 'night', slots: '6 人', guests: '左震宏', dur: 0, st: 'todo', note: '六位礼仪，随节目创意奖一并颁发。' },
    { t: '最强幕后', cat: '会务', venue: 'night', slots: '7 项', guests: '—', dur: 0, st: 'todo', note: '最佳导演 / 编剧 / 女主角 / 策划 / 美术设计 / 剪辑 / 美工。' },
    { t: '幸运奖', cat: '抽奖', venue: 'night', slots: '若干', guests: '主持组', dur: 8, st: 'todo', note: '第一轮抽奖。' },
    { t: '三等奖', cat: '抽奖', venue: 'night', slots: '若干', guests: '主持组', dur: 8, st: 'todo', note: '第二轮抽奖。' },
    { t: '二等奖', cat: '抽奖', venue: 'night', slots: '若干', guests: '主持组', dur: 8, st: 'todo', note: '第三轮抽奖。' },
    { t: '一等奖', cat: '抽奖', venue: 'night', slots: '若干', guests: '主持组', dur: 8, st: 'todo', note: '第四轮抽奖。' },
    { t: '特等奖', cat: '抽奖', venue: 'night', slots: '1 人', guests: '杨哲宇', dur: 8, st: 'todo', note: '第五轮压轴抽奖。' }
  ];

  /* ---- 2026 年会会议事项及时间节点安排（12 项，截止日按 12.27–1.15 折算为会前天数；基准日 2027-01-23） ---- */
  var tasks26 = [
    { t: '奖牌物料过款', g: '物料', owner: '张影影', off: -27, st: 'todo' },
    { t: '节目排期规划：统计节目数量、总时长、平均时长', g: '内容', owner: '李轶雯', off: -26, st: 'todo' },
    { t: '人员确认：主持人 8 个、礼仪 16 个、喊奖 8+2 个', g: '人员', owner: '周和悦', off: -26, st: 'todo' },
    { t: '人员名单、名牌（含 8 年以上家长 + 外来宾客）、座次牌（上午场 + 下午场）', g: '内容', owner: '张影影', off: -26, st: 'todo' },
    { t: '伴手礼 & 随行家长礼品', g: '物料', owner: '张影影', off: -20, st: 'todo' },
    { t: '教学获奖数据整理 & 销售获奖数据整理', g: '内容', owner: '周和悦 & 张影影', off: -17, st: 'todo' },
    { t: '初版 PPT（上午场 + 下午场）', g: '内容', owner: '孙雨欣', off: -17, st: 'todo' },
    { t: '交付照片（获奖人员半身职业照）', g: '宣传', owner: '孙雨欣', off: -14, st: 'todo' },
    { t: '初版分享 PPT + 颁奖词', g: '内容', owner: '周和悦 & 张影影', off: -13, st: 'todo' },
    { t: '初版主持稿', g: '内容', owner: '常艳男', off: -11, st: 'todo' },
    { t: '选礼服，初次彩排', g: '彩排', owner: '常艳男', off: -8, st: 'todo' },
    { t: '专访人员会议室设计 & 拍摄 & 剪辑；祝福视频拍摄 & 剪辑', g: '宣传', owner: '李轶雯（文静）', off: -8, st: 'todo' }
  ];

  /* ---- 筹备清单（off = 相对年会日的天数，负数为会前） ---- */
  var tasks = [
    { t: '届次立项 · 定档期 / 场地 / 预算', g: '场地', owner: '统筹组 · 杨老师', off: -45, st: 'done' },
    { t: '会场预定（锁定日期与容量）', g: '场地', owner: '统筹组', off: -45, st: 'done' },
    { t: '主持人确定（4 名）', g: '人员', owner: '统筹组', off: -25, st: 'done' },
    { t: '礼仪确定（8 名）', g: '人员', owner: '左震宏', off: -25, st: 'done' },
    { t: '会议 PPT 制作及备份', g: '内容', owner: '技术组', off: -14, st: 'doing' },
    { t: '邀请函制作', g: '宣传', owner: '新媒体', off: -15, st: 'doing' },
    { t: '暖场视频制作', g: '宣传', owner: '新媒体', off: -12, st: 'todo' },
    { t: '各校区团建照片收集', g: '内容', owner: '校区联络', off: -12, st: 'todo' },
    { t: '节目征集 · 节目单定稿', g: '内容', owner: '节目组', off: -12, st: 'todo' },
    { t: '横幅 / 易拉宝海报 / 展架', g: '宣传', owner: '新媒体', off: -12, st: 'todo' },
    { t: '优秀教师分享人敲定 · 分享词对接', g: '内容', owner: '杨老师', off: -10, st: 'todo' },
    { t: '颁奖词汇总与定稿', g: '内容', owner: '主持组', off: -10, st: 'todo' },
    { t: '摄影师 · 新媒体摄像确认', g: '宣传', owner: '新媒体', off: -10, st: 'todo' },
    { t: '主持稿定稿（上半场 / 下半场）', g: '内容', owner: '主持组', off: -8, st: 'todo' },
    { t: '获奖名单汇总 · 证书打印', g: '内容', owner: '教务组', off: -7, st: 'todo' },
    { t: '颁奖嘉宾确认（逐项对接）', g: '人员', owner: '统筹组', off: -7, st: 'todo' },
    { t: '证书 / 奖品 / 奖杯 到位核对', g: '物料', owner: '物料组', off: -7, st: 'todo' },
    { t: '旗子 / 举手牌 / 汽车 KT 板 / KA 授牌', g: '物料', owner: '物料组', off: -7, st: 'todo' },
    { t: '主持人礼服（4 套）', g: '物料', owner: '礼仪组', off: -7, st: 'todo' },
    { t: '服装确认：学科工装 / 管理层服装', g: '人员', owner: '统筹组', off: -7, st: 'todo' },
    { t: '管理层台卡', g: '物料', owner: '物料组', off: -5, st: 'todo' },
    { t: '抽奖券 / 抽奖箱 / 抽奖系统', g: '物料', owner: '技术组', off: -3, st: 'todo' },
    { t: '军令状物料 · 签署顺序表', g: '物料', owner: '统筹组', off: -3, st: 'todo' },
    { t: '手机收纳袋（无手机会议）', g: '物料', owner: '礼仪组', off: -3, st: 'todo' },
    { t: '流程单打印（给 PPT 播放老师）', g: '内容', owner: '主持组', off: -2, st: 'todo' },
    { t: '茶歇 · 会场饮用水', g: '物料', owner: '场务组', off: -2, st: 'todo' },
    { t: '提前进场 · 座位数量核实', g: '场地', owner: '场务组', off: -1, st: 'todo' },
    { t: '签到墙搭建 · 签到笔 · 引导牌', g: '场地', owner: '场务组', off: -1, st: 'todo' },
    { t: '4 支话筒 + 备用电池', g: '技术', owner: '技术组', off: -1, st: 'todo' },
    { t: '双电脑接大屏 · PPT 联调', g: '技术', owner: '技术组', off: -1, st: 'todo' },
    { t: '音乐 / 音效 / 抽奖联调', g: '技术', owner: '技术组', off: -1, st: 'todo' },
    { t: '礼仪培训 · 奖品按发放顺序摆放', g: '人员', owner: '左震宏', off: -1, st: 'todo' },
    { t: '全流程彩排 ×2（含主持对稿）', g: '彩排', owner: '全体', off: -1, st: 'todo' },
    { t: '工作人员简餐', g: '物料', owner: '场务组', off: -1, st: 'todo' },
    { t: '复盘会 · 素材归档', g: '内容', owner: '统筹组', off: 3, st: 'todo' }
  ];

  /* ---- 人员分工 ---- */
  var crew = [
    { g: '统筹组', duty: '全局节奏、预算、决策与对外协调', members: [
      { name: '杨老师', role: '总指挥 · 致辞 / 晋升讲解' },
      { name: '郑老师', role: '总统筹 · 总结 / 颁奖' },
      { name: '崔老师', role: '会务统筹 · 场地 / 物料' },
      { name: '总部老师', role: '总部支持' }
    ] },
    { g: '主持组', duty: '上下半场串词、对稿与现场控场', members: [
      { name: '主持 A（待定）', role: '主会场 / 晚宴场' },
      { name: '主持 B（待定）', role: '主会场 / 晚宴场' },
      { name: '主持 C（待定）', role: '主会场 / 晚宴场' },
      { name: '主持 D（待定）', role: '主会场 / 晚宴场' }
    ] },
    { g: '礼仪组', duty: '签到、引导、奖品递送与授牌配合', members: [
      { name: '左震宏', role: '礼仪组长 · 培训' },
      { name: '礼仪 8 名', role: '签到 / 引导 / 托盘' }
    ] },
    { g: '技术组', duty: '大屏、PPT、音乐音效、抽奖系统', members: [
      { name: 'PPT 播放 A', role: '主会场 · 持流程单' },
      { name: 'PPT 播放 B', role: '晚宴场 · 备份机' },
      { name: '音控', role: '音乐 / 话筒 / 音效' },
      { name: '抽奖系统', role: '抽奖软件 / 抽奖箱' }
    ] },
    { g: '宣传组', duty: '影像记录、新媒体传播、物料设计', members: [
      { name: '专业摄影师', role: '全程拍照' },
      { name: '新媒体 A', role: '短视频 / 直播' },
      { name: '新媒体 B', role: '签到墙 / 花絮' }
    ] },
    { g: '校区联络', duty: '名单收集、团队展示、军令状组织', members: [
      { name: '铜山 · 云龙 · 泉山 · 奥体', role: '一、二战区' },
      { name: '贾汪 · 矿大 · 鼓楼 · 经开', role: '三、四战区' },
      { name: '沛县 · 总部', role: '总部战区' }
    ] }
  ];

  /* ---- 倒排里程碑 ---- */
  var milestones = [
    { off: -45, t: '立项 · 定档期 / 场地 / 预算', owner: '统筹组', st: 'done' },
    { off: -30, t: '总方案与流程骨架定稿', owner: '统筹组', st: 'doing' },
    { off: -21, t: '奖项申报与名单初稿', owner: '各校区 / 部门', st: 'todo' },
    { off: -14, t: '名单锁定 · PPT / 视频开工', owner: '内容组', st: 'todo' },
    { off: -10, t: '分享人与颁奖词定稿', owner: '主持组', st: 'todo' },
    { off: -7,  t: '物料到位 · 证书奖品付印', owner: '物料组', st: 'todo' },
    { off: -3,  t: '终版流程单与串词下发', owner: '主持组', st: 'todo' },
    { off: -1,  t: '进场布置 · 全流程彩排 ×2', owner: '全体', st: 'todo' },
    { off: 0,   t: '盛典日 · 主会场 + 晚宴场', owner: '全体', st: 'todo' },
    { off: 3,   t: '复盘归档 · 素材交付', owner: '宣传组', st: 'todo' }
  ];

  return { stages: stages, segments: segments, awards: awards, tasks: tasks, tasks26: tasks26, crew: crew, milestones: milestones };
})();
