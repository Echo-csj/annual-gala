/* ============================================================
 * 年会项目组 · 推进工作台 —— 应用逻辑
 * 零依赖 · 本地优先 · 可选 GitHub 团队同步
 * ============================================================ */
(function () {
  'use strict';

  var LS_KEY = 'nhwb_v1';
  var WHO_KEY = 'nhwb_who';

  var TYPE = {
    '致辞': '#A9791F', '颁奖': '#B0262E', '表演': '#9C4468', '抽奖': '#C08A2A', '仪式': '#9A5F26',
    '筹备': '#7B7163', '内容': '#8A7760', '人员': '#8E6F5E', '技术': '#4E7285', '彩排': '#8A6A3C',
    '休息': '#7D6F66', '串场': '#94795F'
  };
  var TASK_GROUPS = ['内容', '场地', '物料', '人员', '技术', '宣传', '彩排'];
  var SEG_ST = { todo: '未开始', doing: '进行中', done: '已完成', risk: '风险' };
  var AW_ST = { todo: '待确认', doing: '核对中', done: '已定稿', risk: '有风险' };
  var TASK_ST = { todo: '待启动', doing: '进行中', done: '已完成', blocked: '阻塞' };
  var VEN_ST = { todo: '待考察', hold: '已预订', done: '已签约', risk: '已放弃' };
  var VEN_KINDS = ['主会场', '晚宴场', '住宿', '餐饮', '其他'];
  var LAYOUTS = ['剧院式', '课桌式', '圆桌式', '宴会式', 'U 型', '不设座'];
  var DUR_PRESETS = [5, 10, 15, 20, 25, 30, 45, 60, 90];
  var PHASES = [{ k: 'all', t: '全部事项' }, { k: 'pre', t: '会前准备' }, { k: 'mid', t: '会中' }, { k: 'post', t: '会后' }];
  var PH_NAME = { pre: '会前准备', mid: '会中', post: '会后' };
  var PH_DESC = { all: '全部筹备事项', pre: '盛典日前 2 天及更早（T-2 之前）', mid: '盛典前一天与当天（T-1 ~ T-0）', post: '盛典结束之后（T+1 起）' };
  var PH_SHORT = { pre: '会前', mid: '会中', post: '会后' };
  var AW_CATS = ['专业考', '特别奖', '教学技能', '续费', '进步率', '课时', '年度榜', '行政', '文化', '年度最佳', '服务贡献', '节目', '会务', '抽奖'];
  var NAV = [
    { v: 'dash', t: '指挥台', k: '1', i: 'dash' },
    { v: 'flow', t: '流程编排', k: '2', i: 'flow' },
    { v: 'venue', t: '场地', k: '3', i: 'pin' },
    { v: 'awards', t: '奖项矩阵', k: '4', i: 'awards' },
    { v: 'tasks', t: '筹备清单', k: '5', i: 'tasks' },
    { v: 'crew', t: '人员分工', k: '6', i: 'crew' },
    { v: 'ms', t: '倒排里程碑', k: '7', i: 'ms' },
    { v: 'sync', t: '数据与协作', k: '8', i: 'sync' }
  ];
  var ICON = {
    dash: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',
    flow: '<path d="M8.5 6h12M8.5 12h12M8.5 18h12"/><circle cx="4" cy="6" r="1.1"/><circle cx="4" cy="12" r="1.1"/><circle cx="4" cy="18" r="1.1"/>',
    pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
    awards: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4.2a2 2 0 0 0 2.1 2.6M17 6h2.8a2 2 0 0 1-2.1 2.6"/><path d="M12 14v5M8 19.5h8"/>',
    tasks: '<rect x="3" y="3" width="18" height="18" rx="4.5"/><path d="M8 12.2l2.8 2.8 5.2-5.8"/>',
    crew: '<circle cx="9" cy="8.2" r="3.3"/><path d="M2.8 20c0-3.4 2.8-5.6 6.2-5.6s6.2 2.2 6.2 5.6"/><path d="M16.2 5.3a3.3 3.3 0 0 1 0 5.9M18 20c0-2.6-.9-4.3-2.7-5.2"/>',
    ms: '<path d="M5.5 21V4M5.5 5h12l-2.2 4 2.2 4h-12"/>',
    sync: '<path d="M20 12a8 8 0 0 0-14.3-4.2M4 12a8 8 0 0 0 14.3 4.2"/><path d="M4 4v4h4M20 20v-4h-4"/>'
  };

  var state = null;
  var ui = { view: 'dash', stage: 'main', awardFilter: 'all', taskFilter: 'all', taskPhase: 'all', drawer: null, edMenu: false, palOpen: false, palSel: 0, palItems: [], drag: null };

  /* ================= 工具 ================= */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function uid(p) { return (p || 'i') + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toMin(s) { var p = String(s || '00:00').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function toHHMM(m) { m = Math.round(m); var h = Math.floor(m / 60), mm = m % 60; if (h >= 24) h = h % 24; return pad(h) + ':' + pad(mm); }
  function hdur(m) { m = Math.round(m); if (m < 60) return m + ' 分钟'; var h = Math.floor(m / 60), r = m % 60; return h + ' 小时' + (r ? ' ' + r + ' 分' : ''); }
  function hdurShort(m) { m = Math.round(m); if (m < 60) return m + ' 分'; var h = Math.floor(m / 60), r = m % 60; return h + 'h' + (r ? ' ' + r + 'm' : ''); }
  function dpart(s) { var p = String(s).split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); }
  function offDate(dateStr, off) { var d = dpart(dateStr); d.setDate(d.getDate() + (+off || 0)); return d; }
  function fmtYMD(d) { return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function fmtMD(d) { return pad(d.getMonth() + 1) + '.' + pad(d.getDate()); }
  function fmtISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function weekName(d) { return '周' + '日一二三四五六'[d.getDay()]; }
  function daysFromNow(d) {
    var t = (typeof d === 'string') ? dpart(d) : d;
    var n = new Date();
    var a = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((new Date(t.getFullYear(), t.getMonth(), t.getDate()) - a) / 86400000);
  }
  function offTag(off) { off = +off || 0; if (off === 0) return 'D-Day'; return off < 0 ? 'D' + off : 'D+' + off; }
  function validTime(s) { return /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(s || '').trim()); }
  function normTime(s) { var p = String(s).trim().split(':'); return pad(+p[0]) + ':' + p[1]; }
  /* 日期是否已定档（'' / null = 未定档） */
  function hasDate(e) { return /^\d{4}-\d{2}-\d{2}$/.test(String((e && e.date) || '')); }
  function dateTxt(e) { return hasDate(e) ? fmtYMD(dpart(e.date)) : '档期未定'; }
  /* 印章 / 水印用字：取干支标签去掉「· 羊年」后的末字（丁未 → 未） */
  function markOf(e) {
    var mk = String((e && e.label) || '').split('·')[0].trim();
    if (!mk || /待定/.test(mk)) return '年';
    return mk.slice(-1);
  }
  /* 最近 n 个周六（年会通常放周六），用于定档快捷候选 */
  function comingSaturdays(n) {
    var out = [], d = new Date(); d.setHours(0, 0, 0, 0);
    var add = (6 - d.getDay() + 7) % 7; if (add === 0) add = 7;
    d.setDate(d.getDate() + add);
    for (var i = 0; i < n; i++) out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i * 7));
    return out;
  }
  function icon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>'; }

  /* 会场布局示意图（纯几何小图，随布局类型变化） */
  function layoutGlyph(layout) {
    var stage = '<rect x="17" y="2" width="14" height="3" rx="1" fill="currentColor" opacity=".45"/>';
    var open = '<svg class="lglyph" viewBox="0 0 48 32" aria-hidden="true">' + stage, close = '</svg>';
    var dots = '', i, j;
    if (layout === '剧院式') {
      var ys = [8, 13.6, 19.2, 24.8], xs = [7, 13.8, 20.6, 27.4, 34.2, 41];
      for (i = 0; i < ys.length; i++) for (j = 0; j < xs.length; j++) dots += '<circle cx="' + xs[j] + '" cy="' + ys[i] + '" r="1.45"/>';
      return open + '<g fill="currentColor" opacity=".72">' + dots + '</g>' + close;
    }
    if (layout === '课桌式') {
      var ry = [8, 14.5, 21, 27.5], rx = [8, 19, 30];
      for (i = 0; i < ry.length; i++) for (j = 0; j < rx.length; j++) dots += '<rect x="' + rx[j] + '" y="' + ry[i] + '" width="10" height="2.6" rx=".8"/>';
      return open + '<g fill="currentColor" opacity=".6">' + dots + '</g>' + close;
    }
    if (layout === '圆桌式' || layout === '宴会式') {
      var pts = layout === '圆桌式'
        ? [[11, 11], [24, 11], [37, 11], [11, 22], [24, 22], [37, 22]]
        : [[15, 12], [33, 12], [15, 24], [33, 24], [24, 18]];
      var rr = layout === '圆桌式' ? 4 : 5;
      for (i = 0; i < pts.length; i++) dots += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="' + rr + '" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="1" fill="currentColor"/>';
      return open + '<g opacity=".72">' + dots + '</g>' + close;
    }
    if (layout === 'U 型') {
      return open + '<g fill="currentColor" opacity=".75"><path d="M13 8v14h22V8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><rect x="11" y="6" width="2.4" height="19" rx="1"/><rect x="34.6" y="6" width="2.4" height="19" rx="1"/><rect x="11" y="21.4" width="26" height="2.4" rx="1"/></g>' + close;
    }
    if (layout === '不设座') {
      return open + '<path d="M8 15h32M8 21h32M8 27h32" stroke="currentColor" stroke-width="1.1" stroke-dasharray="2 3.2" opacity=".45"/>' + close;
    }
    return open + '<text x="24" y="19" text-anchor="middle" font-size="7" fill="currentColor" opacity=".4">待定</text>' + close;
  }
  function layoutOpts(cur) {
    return '<option value=""' + (!cur ? ' selected' : '') + '>未定</option>' + LAYOUTS.map(function (l) { return '<option value="' + l + '"' + (l === cur ? ' selected' : '') + '>' + l + '</option>'; }).join('');
  }
  /* 流程时长：预设下拉 + 步进按钮 */
  function durSelect(s) {
    var v = +s.dur || 0, hit = DUR_PRESETS.indexOf(v) >= 0;
    return '<select class="dsel" data-dur-set="' + s.id + '" title="选择常用时长（分钟）">' +
      '<option value=""' + (hit ? '' : ' selected') + '>选时长</option>' +
      DUR_PRESETS.map(function (p) { return '<option value="' + p + '"' + (p === v ? ' selected' : '') + '>' + p + '′</option>'; }).join('') + '</select>';
  }

  function toast(msg) {
    var box = $('toasts'); if (!box) return;
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () { el.style.transition = 'opacity .3s, transform .3s'; el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; setTimeout(function () { el.remove(); }, 320); }, 2200);
  }

  /* ================= 种子数据 ================= */
  function sessRec(x) { x = x || {}; return { layout: x.layout || '', seat: x.seat || '', zone: x.zone || '' }; }
  function venueRec(o) {
    o = o || {};
    return {
      id: o.id || uid('v'), name: o.name || '新场地', kind: o.kind || '主会场',
      addr: o.addr || '', cap: o.cap || '', contact: o.contact || '', phone: o.phone || '',
      cost: o.cost || '', st: o.st || 'todo', note: o.note || '', main: !!o.main,
      am: sessRec(o.am), pm: sessRec(o.pm)
    };
  }

  function buildEdition(id, meta, allDone) {
    var t = window.NH_TEMPLATE;
    var stages = t.stages.map(function (s) { return clone(s); });
    var segments = {};
    t.stages.forEach(function (s) {
      segments[s.id] = t.segments[s.id].map(function (x) {
        var o = clone(x); o.id = uid('s'); o.st = allDone ? 'done' : x.st; return o;
      });
    });
    var taskSrc = t.tasks.concat(allDone ? [] : (t.tasks26 || []));
    var ed0 = {
      id: id, name: meta.name, short: meta.short, label: meta.label, date: meta.date, venue: meta.venue,
      archived: !!meta.archived,
      venues: (meta.venues && meta.venues.length) ? meta.venues.map(venueRec) : [venueRec({ name: meta.venue || '待定（酒店会场）', kind: '主会场', st: allDone ? 'done' : 'todo', main: true })],
      stages: stages, segments: segments,
      awards: t.awards.map(function (x) { var o = clone(x); o.id = uid('a'); o.st = allDone ? 'done' : x.st; return o; }),
      tasks: taskSrc.map(function (x) { var o = clone(x); o.id = uid('t'); o.st = allDone ? 'done' : x.st; return o; }),
      crew: t.crew.map(function (g) { var o = clone(g); o.id = uid('c'); o.members = g.members.map(function (m) { var mm = clone(m); mm.id = uid('m'); return mm; }); return o; }),
      milestones: t.milestones.map(function (x) { var o = clone(x); o.id = uid('k'); o.st = allDone ? 'done' : x.st; return o; }),
      mig: { t26: 1, v: 1, aw: 1 }
    };
    linkAwards(ed0);
    return ed0;
  }

  function seed() {
    var e27 = buildEdition('ed-2027', {
      name: '2026 财年 · 丁未羊年年度盛典', short: '2026 财年 · 羊年', label: '丁未 · 羊年', date: '2027-01-23', venue: '待定（酒店会场）', archived: false,
      venues: [{ name: '待定（酒店会场）', kind: '主会场', st: 'todo', main: true, note: '先把候选场地逐条登记进来，实地考察后把选定的一家设为「主场」。', am: { layout: '剧院式', seat: '', zone: '' }, pm: { layout: '宴会式', seat: '', zone: '' } }]
    }, false);
    var e24 = buildEdition('ed-2024', {
      name: '2024 财年 · 甲辰龙年年度盛典', short: '2024 财年 · 龙年', label: '甲辰 · 龙年', date: '2025-01-14', venue: '酒店会场', archived: true,
      venues: [{ name: '酒店会场', kind: '主会场', st: 'done', main: true, am: { layout: '剧院式' }, pm: { layout: '宴会式' } }]
    }, true);
    return {
      v: 1, active: e27.id, editions: (function () { var o = {}; o[e27.id] = e27; o[e24.id] = e24; return o; })(),
      sync: { owner: '', repo: '', branch: 'main', path: 'data/gala.json', token: '', auto: false, sha: null, last: null, ok: null, at: null },
      savedAt: Date.now()
    };
  }

  /* 旧数据迁移：补齐场地、2026 会议事项（12 项）—— 只对未归档届次执行一次 */
  function migrate(o) {
    var t = window.NH_TEMPLATE, changed = false;
    Object.keys(o.editions || {}).forEach(function (id) {
      var e = o.editions[id]; if (!e) return;
      e.mig = e.mig || {};
      if (!Array.isArray(e.venues) || !e.mig.v) {
        e.venues = Array.isArray(e.venues) ? e.venues.map(venueRec) : [venueRec({ name: e.venue || '待定', kind: '主会场', st: e.archived ? 'done' : 'todo', main: true })];
        e.mig.v = 1; changed = true;
      }
      if (!e.archived && !e.mig.t26) {
        (t.tasks26 || []).forEach(function (x) {
          if (e.tasks.some(function (k) { return k.t === x.t; })) return;
          var c = clone(x); c.id = uid('t'); e.tasks.push(c);
        });
        e.mig.t26 = 1; changed = true;
      }
      var vfix = false;
      (e.venues || []).forEach(function (v) { if (!v.am || !v.pm) { v.am = sessRec(v.am); v.pm = sessRec(v.pm); vfix = true; } });
      if (vfix) { changed = true; }
      if (!e.mig.aw) { linkAwards(e); e.mig.aw = 1; changed = true; }
      else {
        var ac = 0; (e.awards || []).forEach(function (a) { if (a.segId) ac++; });
        if (!ac) { linkAwards(e); changed = true; }
      }
    });
    return changed;
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !o.editions || !o.active || !o.editions[o.active]) return null;
      o.sync = o.sync || { owner: '', repo: '', branch: 'main', path: 'data/gala.json', token: '', auto: false, sha: null, last: null };
      if (migrate(o)) { try { localStorage.setItem(LS_KEY, JSON.stringify(o)); } catch (e2) { } }
      return o;
    } catch (e) { return null; }
  }

  function save() {
    state.savedAt = Date.now();
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { }
    updateSyncDot();
  }
  var pushTimer = null;
  function touch() {
    try { syncAwards(ed()); } catch (err) { }
    save();
    if (cloudMode) { cloudSchedulePush(); return; }
    var c = state.sync;
    if (c.auto && c.owner && c.repo && c.token) {
      clearTimeout(pushTimer);
      pushTimer = setTimeout(function () { ghPush(true); }, 4000);
    }
  }

  /* ================= 云端实时协作（WorkBuddy 云服务 · 数据库 + RPC） =================
   * 数据模型：gala_docs 单行 id='main' 存整份 state（editions/active），rev 每次修改 +1；
   *           gala_history 存最近 40 个版本可回滚；gala_push(jsonb, rev, who) 原子比对 rev 并写入。
   * 策略：打开即拉最新 → 每 3 秒轮询 rev → 有变即拉取并重绘（正在输入时暂缓，失焦后再应用）；
   *       本机修改 0.65 秒防抖后自动上传；rev 冲突时做三方合并（merge3），合并后再写。 */
  var cloud = null, cloudMode = false;
  var CL = { rev: 0, base: null, ready: false, on: false, dirty: false, pushing: false, timer: 0, pollTimer: 0, fails: 0, ticks: 0, lastAt: 0, lastBy: '', byMe: false, err: '', who: '', hist: [], histAt: 0, histBusy: false, pendingRev: 0 };
  (function () {
    try {
      var cfg = window.NH_CLOUD;
      /* 本机预览（localhost / 127.0.0.1）默认不连云端，避免调试数据写进线上共享文档；真要联调本地云端可加 ?cloud=1 */
      var hst = location.hostname;
      if ((hst === 'localhost' || hst === '127.0.0.1' || hst === '0.0.0.0') && !/[?&]cloud=1(&|$)/.test(location.search)) cfg = null;
      if (window.WorkBuddyCloud && cfg && cfg.endpoint && cfg.publishableKey) {
        cloud = window.WorkBuddyCloud.createWorkBuddyCloud({ endpoint: cfg.endpoint, oauthRelayBaseUrl: cfg.oauthRelayBaseUrl, publishableKey: cfg.publishableKey });
        cloudMode = true;
      }
    } catch (err) { cloud = null; cloudMode = false; }
  })();

  function deq(a, b) { try { return JSON.stringify(a) === JSON.stringify(b); } catch (e) { return false; } }
  function isPlain(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function hasOwn(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* 三方合并：base = 上次同步时的版本，local = 本机当前，remote = 云端最新。
   * 规则：只有一边改了就取改的那边；两边都改：对象逐键合并、带 id 的数组按条目合并、其余以云端为准。 */
  function merge3(base, local, remote) {
    if (deq(local, remote)) return clone(local);
    if (deq(local, base)) return clone(remote);
    if (deq(remote, base)) return clone(local);
    if (isPlain(local) && isPlain(remote) && (base === undefined || isPlain(base))) {
      var b0 = base || {}, out = {}, keys = {}, k;
      Object.keys(b0).forEach(function (x) { keys[x] = 1; });
      Object.keys(local).forEach(function (x) { keys[x] = 1; });
      Object.keys(remote).forEach(function (x) { keys[x] = 1; });
      Object.keys(keys).forEach(function (x) {
        k = x;
        var inB = hasOwn(b0, k), inL = hasOwn(local, k), inR = hasOwn(remote, k);
        var bv = b0[k], lv = local[k], rv = remote[k];
        if (inL && !inR) { if (!inB) out[k] = clone(lv); else if (!deq(lv, bv)) out[k] = clone(lv); return; }
        if (!inL && inR) { if (!inB) out[k] = clone(rv); else if (!deq(rv, bv)) out[k] = clone(rv); return; }
        if (inL && inR) out[k] = merge3(inB ? bv : undefined, lv, rv);
      });
      return out;
    }
    if (Array.isArray(base) && Array.isArray(local) && Array.isArray(remote)) return mergeArr(base, local, remote);
    return remote === undefined ? clone(local) : clone(remote);
  }
  function mergeArr(base, local, remote) {
    function allId(arr) { return Array.isArray(arr) && arr.every(function (x) { return isPlain(x) && x.id != null; }); }
    if (!allId(base) || !allId(local) || !allId(remote)) return clone(remote);
    var bMap = {}, lMap = {}, rMap = {}, i;
    for (i = 0; i < base.length; i++) bMap[base[i].id] = base[i];
    for (i = 0; i < local.length; i++) lMap[local[i].id] = local[i];
    for (i = 0; i < remote.length; i++) rMap[remote[i].id] = remote[i];
    var localOrderSame = deq(local.map(function (x) { return x.id; }), base.map(function (x) { return x.id; }));
    var order = [];
    (localOrderSame ? remote : local).forEach(function (x) { order.push(x.id); });
    remote.forEach(function (x) { if (order.indexOf(x.id) < 0) order.push(x.id); });
    local.forEach(function (x) { if (order.indexOf(x.id) < 0) order.push(x.id); });
    var seen = {}, out = [];
    order.forEach(function (id) {
      if (seen[id]) return; seen[id] = 1;
      var b = bMap[id], l = lMap[id], r = rMap[id], item;
      if (l && r) item = merge3(b, l, r);
      else if (r && !l) { if (!b || !deq(r, b)) item = clone(r); }
      else if (l && !r) { if (!b || !deq(l, b)) item = clone(l); }
      if (item !== undefined) out.push(item);
    });
    return out;
  }

  function cloudPayload() { return { v: 1, active: state.active, editions: clone(state.editions), savedAt: state.savedAt || Date.now() }; }
  function isDrafting() {
    var ae = document.activeElement; if (!ae || !ae.tagName) return false;
    var t = ae.tagName;
    if (t === 'TEXTAREA' || t === 'SELECT') return true;
    if (t === 'INPUT') { var ty = (ae.type || '').toLowerCase(); return ty !== 'button' && ty !== 'checkbox' && ty !== 'submit' && ty !== 'radio'; }
    return !!ae.isContentEditable;
  }
  function clTime(ts) { if (!ts) return ''; var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function clDay(ts) {
    var d = new Date(ts); if (isNaN(d.getTime())) return '—';
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function cloudErrMsg(err) {
    var m = (err && (err.message || err.hint || err.details)) || String(err || '未知错误');
    if (/failed to fetch|networkerror|load failed|network request failed/i.test(m)) return '网络不可达';
    if (/invalid api key|apikey|401|403/i.test(m)) return '云端鉴权未通过（可能是离线版地址）';
    return String(m).slice(0, 60);
  }

  /* 把一份 payload 落到本机：保留本机的 GitHub 同步配置，其余整份替换并重绘 */
  function applyPayload(p) {
    if (!p || !p.editions || !p.active || !p.editions[p.active]) return false;
    var keep = state ? state.sync : null;
    state = { v: p.v || 1, active: p.active, editions: p.editions, savedAt: Date.now(), sync: keep || { owner: '', repo: '', branch: 'main', path: 'data/gala.json', token: '', auto: false, sha: null, last: null } };
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (err) { }
    render();
    if (ui.drawer && !isDrafting()) renderDrawer();
    return true;
  }

  function cloudBoot() {
    try { CL.who = localStorage.getItem(WHO_KEY) || ''; } catch (e) { CL.who = ''; }
    updateCloudBar();
    cloudPull(true).then(function () { if (!CL.pollTimer) CL.pollTimer = setInterval(cloudTick, 3000); });
  }

  function cloudPull(silent) {
    if (!cloudMode || !cloud) return Promise.resolve(false);
    return cloud.database.from('gala_docs').select('rev, data, updated_by, updated_at').eq('id', 'main').maybeSingle().then(function (res) {
      if (res.error) throw res.error;
      var row = res.data;
      CL.ready = true; CL.fails = 0; CL.on = true; CL.err = '';
      if (!row) {
        /* 云端还没有数据：把当前这份（模板或本机数据）作为第 1 版推上去 */
        CL.rev = 0; CL.base = null;
        cloudPush(true);
        return true;
      }
      if (+row.rev !== CL.rev && row.data) {
        if (applyPayload(row.data)) {
          CL.rev = +row.rev; CL.base = clone(row.data);
          CL.lastAt = row.updated_at ? new Date(row.updated_at).getTime() : Date.now();
          CL.lastBy = row.updated_by || ''; CL.byMe = false; CL.dirty = false; CL.pendingRev = 0;
        }
      }
      updateCloudBar();
      return true;
    }).catch(function (err) {
      CL.fails++; CL.on = false; CL.err = cloudErrMsg(err);
      updateCloudBar();
      if (!silent) toast('云端连接失败：' + CL.err);
      return false;
    });
  }

  function cloudPollMeta() {
    if (!cloudMode || !cloud || CL.pushing || CL.dirty) return;
    cloud.database.from('gala_docs').select('rev, updated_by, updated_at').eq('id', 'main').maybeSingle().then(function (res) {
      if (res.error) throw res.error;
      var row = res.data;
      CL.fails = 0; CL.on = true; CL.err = ''; CL.ready = true;
      if (!row) { updateCloudBar(); return; }
      if (+row.rev !== CL.rev) {
        /* 云端有新版本：正在输入时先记下，等失焦后再拉取，避免打断打字 */
        if (isDrafting()) { CL.pendingRev = +row.rev; updateCloudBar(); return; }
        var before = CL.rev;
        cloudPull(true).then(function (ok) {
          if (ok && CL.rev !== before) toast((CL.lastBy || '同事') + ' 刚刚修改了内容 · 已同步到最新');
        });
      } else { updateCloudBar(); }
    }).catch(function (err) {
      CL.fails++; CL.on = false; CL.err = cloudErrMsg(err);
      updateCloudBar();
    });
  }

  function cloudTick() {
    if (document.hidden || !cloud) return;
    CL.ticks++;
    if (CL.fails > 4 && (CL.ticks % 10) !== 0) return;   /* 连续失败后退避：约 30 秒试一次 */
    if (CL.dirty && !CL.pushing) { cloudPush(true); return; }
    if (CL.pendingRev && CL.pendingRev !== CL.rev && !isDrafting()) { cloudPull(true); return; }
    cloudPollMeta();
  }

  function cloudSchedulePush() {
    if (!cloudMode || !cloud) return;
    CL.dirty = true;
    clearTimeout(CL.timer);
    CL.timer = setTimeout(function () { cloudPush(false); }, 650);
    updateCloudBar();
  }

  var clPushing = false;
  function cloudPush(silent) {
    if (!cloudMode || !cloud || clPushing) return;
    clPushing = true; CL.pushing = true; CL.dirty = false;
    var payload = cloudPayload(), who = CL.who || '访客';
    cloud.database.rpc('gala_push', { p_data: payload, p_rev: CL.rev || 0, p_who: who }).then(function (res) {
      if (res.error) throw res.error;
      var r = res.data;
      if (r && r.ok) {
        CL.rev = +r.rev; CL.base = clone(payload); CL.lastAt = Date.now(); CL.lastBy = who; CL.byMe = true; CL.on = true; CL.err = ''; CL.fails = 0; CL.ready = true;
        clPushing = false; CL.pushing = false;
        updateCloudBar();
        if (!deq(payload, cloudPayload())) { CL.dirty = true; clearTimeout(CL.timer); CL.timer = setTimeout(function () { cloudPush(true); }, 250); }
        return null;
      }
      return cloudResolveConflict(payload);
    }).catch(function (err) {
      CL.on = false; CL.err = cloudErrMsg(err); CL.dirty = true; CL.fails++;
      updateCloudBar();
      if (!silent) toast('云端保存失败：' + CL.err + '（修改已留在本机，恢复连接后自动重试）');
    }).then(function () {
      clPushing = false; CL.pushing = false;
      if (CL.dirty && CL.on) { clearTimeout(CL.timer); CL.timer = setTimeout(function () { cloudPush(true); }, 1200); }
    });
  }

  /* 版本冲突：拉云端最新 → 三方合并 → 以最新 rev 再写一次 */
  function cloudResolveConflict(localPayload) {
    return cloud.database.from('gala_docs').select('rev, data, updated_by, updated_at').eq('id', 'main').maybeSingle().then(function (res) {
      if (res.error) throw res.error;
      var row = res.data; if (!row || !row.data) throw new Error('云端尚无数据');
      var merged;
      try { merged = merge3(CL.base || {}, localPayload, row.data); } catch (e) { merged = row.data; }
      return cloud.database.rpc('gala_push', { p_data: merged, p_rev: row.rev, p_who: (CL.who || '访客') }).then(function (r2) {
        if (r2.error) throw r2.error;
        var r = r2.data;
        if (r && r.ok) {
          applyPayload(merged);
          CL.rev = +r.rev; CL.base = clone(merged); CL.lastAt = Date.now(); CL.lastBy = CL.who || '访客'; CL.byMe = true; CL.on = true; CL.err = ''; CL.dirty = false; CL.pendingRev = 0; CL.fails = 0;
          updateCloudBar();
          toast('已把你和 ' + (row.updated_by || '同事') + ' 的修改自动合并保存');
          return null;
        }
        CL.dirty = false;
        return cloudPull(true).then(function () { toast('云端更新太快，已切到最新版本，请再操作一次刚才的修改'); });
      });
    });
  }

  function setWho(v) {
    CL.who = String(v || '').trim().slice(0, 12);
    try { localStorage.setItem(WHO_KEY, CL.who); } catch (e) { }
    updateCloudBar();
  }

  function cloudEnsureHist(force) {
    if (!cloudMode || !cloud || CL.histBusy) return;
    if (!force && CL.histAt && Date.now() - CL.histAt < 20000) return;
    CL.histBusy = true;
    cloud.database.from('gala_history').select('id, rev, who, created_at').order('id', { ascending: false }).limit(40).then(function (res) {
      CL.histBusy = false; CL.histAt = Date.now();
      if (!res.error && Array.isArray(res.data)) { CL.hist = res.data; if (ui.view === 'sync') render(); }
    }).catch(function () { CL.histBusy = false; });
  }

  function updateCloudBar() {
    if (!cloudMode) return;
    var dot = $('syncDot'), txt = $('syncText');
    var st, cls;
    if (!CL.ready && !CL.err) { st = '正在连接云端…'; cls = 'dot'; }
    else if (!CL.on) { st = '云端未连接 · 仅本机'; cls = 'dot bad'; }
    else if (CL.dirty || CL.pushing) { st = '正在保存到云端…'; cls = 'dot'; }
    else { st = '云端已同步' + (CL.lastBy && CL.lastBy !== '访客' && !CL.byMe ? ' · ' + CL.lastBy + ' 改过' : ''); cls = 'dot'; }
    if (dot) dot.className = cls;
    if (txt) { txt.textContent = st; txt.title = CL.lastAt ? '最近同步 ' + clTime(CL.lastAt) : '点击查看云端协作详情'; }
    var wb = $('whoBar'); if (wb) wb.classList.toggle('on', !!(CL.on && !CL.who));
    var wn = $('whoNow'); if (wn) wn.textContent = CL.who || '未填写';
    var co = $('cloudOff');
    if (co) {
      var show = !!(CL.err && CL.fails >= 2);
      co.classList.toggle('on', show);
      if (show) {
        var url = (window.NH_CLOUD && window.NH_CLOUD.siteUrl) || '';
        co.innerHTML = '<b>云端未连接</b>　你打开的可能是不带云端的离线版地址，修改只会存在本机。' + (url ? '云端协作请访问 <a href="' + esc(url) + '">' + esc(url) + '</a>' : '') + '<span class="co-x">（' + esc(CL.err) + '）</span>';
      }
    }
  }

  /* ================= 数据访问 ================= */
  function ed() { return state.editions[state.active]; }
  function getStage(e, id) { for (var i = 0; i < e.stages.length; i++) if (e.stages[i].id === id) return e.stages[i]; return e.stages[0]; }
  function findSeg(e, id) {
    for (var i = 0; i < e.stages.length; i++) {
      var arr = e.segments[e.stages[i].id] || [];
      for (var j = 0; j < arr.length; j++) if (arr[j].id === id) return { stage: e.stages[i], seg: arr[j], i: j };
    }
    return null;
  }
  function findAward(e, id) { for (var i = 0; i < e.awards.length; i++) if (e.awards[i].id === id) return e.awards[i]; return null; }
  function findTask(e, id) { for (var i = 0; i < e.tasks.length; i++) if (e.tasks[i].id === id) return e.tasks[i]; return null; }
  function findMs(e, id) { for (var i = 0; i < e.milestones.length; i++) if (e.milestones[i].id === id) return e.milestones[i]; return null; }
  function findVenue(e, id) { var a = e.venues || []; for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function mainVenue(e) { var a = e.venues || [], v = null; a.forEach(function (x) { if (x.main) v = x; }); return v; }
  function venueTxt(e) { var v = mainVenue(e); return (v && v.name) ? v.name : (e.venue || '场地待定'); }

  /* ---- 筹备事项阶段：会前准备 / 会中 / 会后（由相对盛典日的天数推出） ---- */
  function taskPhase(t) { var off = +t.off || 0; return off >= 1 ? 'post' : off <= -2 ? 'pre' : 'mid'; }

  /* ---- 奖项 ↔ 流程环节 联动 ----
   * 每个奖项尽量认领一个流程环节（如「Q3 专业考 · 琅琊榜」↔「颁奖 · Q3 专业考琅琊榜」）：
   * 环节时长变动 → 奖项时长随之变；奖项时长改动 → 该环节时长随之变（后续环节顺延、总时长重算）。
   * 多个奖项共用一个环节的（如「年度最佳」6 项、会务 3 项）不强行绑定，时长仅作计划参考。 */
  function normTitle(s) { return String(s || '').replace(/[\s·•・「」『』（）()【】\[\]\-–—:：,，、\/]/g, ''); }
  function coreTitle(s) { return normTitle(s).replace(/^(第一轮|第二轮|第三轮|第四轮|第五轮)?(颁奖环节|颁奖|特别奖|抽奖)/, ''); }
  function linkAwards(e) {
    if (!e || !e.awards) return;
    var segs = [];
    e.stages.forEach(function (st) { (e.segments[st.id] || []).forEach(function (sg) { segs.push(sg); }); });
    var claim = {};
    e.awards.forEach(function (a) { if (a.segId) { if (findSeg(e, a.segId)) claim[a.segId] = 1; else a.segId = null; } });
    /* 第一遍：环节名包含奖项名，且只命中一个环节 */
    e.awards.forEach(function (a) {
      if (a.segId) return;
      var an = normTitle(a.t); if (an.length < 3) return;
      var hits = [];
      segs.forEach(function (sg) { if (normTitle(sg.t).indexOf(an) >= 0) hits.push(sg.id); });
      if (hits.length === 1) { a.segId = hits[0]; claim[hits[0]] = 1; }
    });
    /* 第二遍：奖项名包含环节核心名，且该环节只被这一个奖项认领（天道酬勤 · 马到成功 ↔ 颁奖 · 天道酬勤） */
    var cand = {};
    e.awards.forEach(function (a) {
      if (a.segId) return;
      var an = normTitle(a.t);
      segs.forEach(function (sg) {
        var core = coreTitle(sg.t); if (core.length < 3) return;
        if (an.indexOf(core) >= 0 && !claim[sg.id]) { (cand[sg.id] = cand[sg.id] || []).push(a); }
      });
    });
    Object.keys(cand).forEach(function (sid) { if (cand[sid].length === 1) cand[sid][0].segId = sid; });
  }
  function awLink(e, a) {
    if (!a || !a.segId) return null;
    var f = findSeg(e, a.segId); if (!f) return null;
    var row = null, sc = schedule(e, f.stage.id);
    sc.rows.forEach(function (r) { if (r.seg.id === a.segId) row = r; });
    return row ? { stage: f.stage, seg: f.seg, row: row } : null;
  }
  function syncAwards(e) {
    (e.awards || []).forEach(function (a) {
      if (!a.segId) return;
      var f = findSeg(e, a.segId);
      if (f) a.dur = (+f.seg.dur || 0);
    });
  }

  /* 排期：start 起逐环节累加 dur；锚点可锁定开始时间。
   * 恒等式：total（总时长 = 结束 − 起始） = sumDur（各环节时长合计）+ idle（锚点空档）− overlap（锚点重叠） */
  function schedule(e, stageId) {
    var st = getStage(e, stageId), segs = e.segments[stageId] || [];
    var t = toMin(st.start), out = [], conflict = false, sumDur = 0, idle = 0, overlap = 0;
    segs.forEach(function (sg, i) {
      var start = t;
      if (sg.anchor && validTime(sg.anchor)) {
        var a = toMin(sg.anchor), gap = a - t;
        if (gap < 0) { conflict = true; overlap += -gap; }
        else idle += gap;
        start = a;
      }
      var end = start + (+sg.dur || 0);
      sumDur += (+sg.dur || 0);
      out.push({ seg: sg, start: start, end: end, idx: i + 1 });
      t = end;
    });
    var limit = toMin(st.limit);
    return { rows: out, start: toMin(st.start), end: t, total: t - toMin(st.start), sumDur: sumDur, idle: idle, overlap: overlap, limit: limit, over: t > limit, conflict: conflict };
  }

  function dueInfo(e, off, st) {
    if (!hasDate(e)) return { date: null, label: '待定档', dn: null, over: false, now: false, tbd: true };
    var d = offDate(e.date, off), dn = daysFromNow(d);
    var label, over = false, now = false;
    if (e.archived) { label = fmtMD(d); }
    else if (dn < 0 && st !== 'done') { label = '逾期 ' + (-dn) + ' 天'; over = true; }
    else if (dn === 0 && st !== 'done') { label = '今天'; now = true; }
    else { label = offTag(off); }
    return { date: d, label: label, dn: dn, over: over, now: now, tbd: false };
  }

  /* ================= 侧栏 ================= */
  function editionMenuHTML() {
    var ids = Object.keys(state.editions);
    ids.sort(function (a, b) { return ((state.editions[b].date || '9999') < (state.editions[a].date || '9999')) ? -1 : 1; });
    var h = ids.map(function (id) {
      var e = state.editions[id], on = id === state.active;
      return '<div class="ed-item ' + (on ? 'on' : '') + '" data-act="switch-ed" data-id="' + id + '">' +
        '<div><div class="t">' + esc(e.short || e.name) + '</div><small>' + (hasDate(e) ? fmtYMD(dpart(e.date)) : '档期未定') + ' · ' + (e.archived ? '已归档' : '筹备中') + '</small></div>' +
        (on ? '<span class="tick">当前</span>' : '') + '</div>';
    }).join('');
    h += '<div class="ed-item ed-new" data-act="new-ed">＋ 新建届次（复制当前流程）</div>';
    return h;
  }

  function renderSide() {
    var e = ed();
    $('edName').textContent = e.short || e.name;
    var seal = document.querySelector('.seal span'); if (seal) seal.textContent = markOf(e);
    $('edMenu').innerHTML = editionMenuHTML();
    $('edMenu').classList.toggle('on', !!ui.edMenu);
    $('edBtn').classList.toggle('open', !!ui.edMenu);

    var counts = {};
    var segsTotal = 0, segDone = 0;
    e.stages.forEach(function (s) { (e.segments[s.id] || []).forEach(function (x) { segsTotal++; if (x.st === 'done') segDone++; }); });
    var pend = e.tasks.filter(function (t) { return t.st === 'todo' || t.st === 'doing'; }).length;
    var blocked = e.tasks.filter(function (t) { return t.st === 'blocked'; }).length;
    var awPend = e.awards.filter(function (a) { return a.st !== 'done'; }).length;
    counts.flow = { n: segsTotal - segDone > 0 ? (segsTotal - segDone) : 0, warn: false };
    counts.tasks = { n: pend + blocked, warn: blocked > 0 };
    counts.awards = { n: awPend, warn: false };

    $('nav').innerHTML = NAV.map(function (n) {
      var c = counts[n.v];
      var badge = '';
      if (c && c.n > 0) badge = '<span class="nav-badge' + (c.warn ? ' warn' : '') + '">' + c.n + '</span>';
      else badge = '<span class="nav-k">' + n.k + '</span>';
      return '<button class="nav-item' + (ui.view === n.v ? ' on' : '') + '" data-act="nav" data-view="' + n.v + '">' + icon(n.i) + '<span>' + n.t + '</span>' + badge + '</button>';
    }).join('');
  }

  function updateSyncDot() {
    var dot = $('syncDot'), txt = $('syncText'); if (!dot) return;
    if (cloudMode) { updateCloudBar(); return; }
    var c = state.sync;
    var connected = !!(c.owner && c.repo && c.token);
    dot.className = 'dot' + (connected ? (c.ok === false ? ' bad' : '') : ' off');
    if (!connected) txt.textContent = '已保存至本机';
    else if (c.ok === false) txt.textContent = '同步异常 · 点此查看';
    else txt.textContent = '已连接 · ' + c.repo;
  }

  /* ================= 视图：指挥台 ================= */
  /* 纯装饰：五瓣环（无文字、无释义）—— 羊年届次的视觉点缀 */
  function ornamentSVG() {
    var pts = [], cols = ['#8E1B22', '#C9A55C', '#B08A3E', '#A8262D', '#C9A55C'];
    for (var i = 0; i < 5; i++) { var a = (-90 + i * 72) * Math.PI / 180; pts.push([75 + Math.cos(a) * 42, 75 + Math.sin(a) * 42]); }
    var poly = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var dots = pts.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === 0 ? 7.5 : 5) + '" fill="' + cols[i] + '" fill-opacity="' + (i === 0 ? '.72' : '.5') + '"/>';
    }).join('');
    return '<svg class="hero-orn" width="200" height="200" viewBox="0 0 150 150" fill="none" aria-hidden="true">' +
      '<circle cx="75" cy="75" r="70" stroke="#B08A3E" stroke-opacity=".42" stroke-width="1" stroke-dasharray="1 5"/>' +
      '<circle cx="75" cy="75" r="56" stroke="#8E1B22" stroke-opacity=".26" stroke-width="1"/>' +
      '<polygon points="' + poly + '" stroke="#B08A3E" stroke-opacity=".5" stroke-width="1"/>' +
      dots +
      '<circle cx="75" cy="75" r="12" stroke="#8E1B22" stroke-opacity=".5" stroke-width="1.2"/><circle cx="75" cy="75" r="2.6" fill="#8E1B22" fill-opacity=".62"/>' +
      '</svg>';
  }

  function viewDash() {
    var e = ed();
    var dated = hasDate(e);
    var arch = !!e.archived;
    var dn = (dated && !arch) ? daysFromNow(e.date) : null;
    var wd = dated ? weekName(dpart(e.date)) : '';
    var isGoat = /羊/.test(e.label || '') || /羊/.test(e.name || '');

    var groups = e.stages.map(function (s) {
      var sc = schedule(e, s.id);
      var done = sc.rows.filter(function (r) { return r.seg.st === 'done'; }).length;
      return { def: s, sc: sc, done: done, total: sc.rows.length };
    });
    var segAll = 0, segDone = 0;
    groups.forEach(function (g) { segAll += g.total; segDone += g.done; });
    var tDone = e.tasks.filter(function (t) { return t.st === 'done'; }).length;
    var awDone = e.awards.filter(function (a) { return a.st === 'done'; }).length;
    var overdue = dated ? e.tasks.filter(function (t) { return t.st !== 'done' && t.st !== 'blocked' && daysFromNow(offDate(e.date, t.off)) < 0 && !arch; }) : [];
    var risks = [];
    groups.forEach(function (g) {
      g.sc.rows.forEach(function (r) { if (r.seg.st === 'risk') risks.push({ t: r.seg.t, m: g.def.name + ' · 标记为风险' }); });
      if (g.sc.over) risks.push({ t: g.def.name + ' 超出截止 ' + g.def.limit, m: '当前预计结束 ' + toHHMM(g.sc.end) });
      if (g.sc.conflict) risks.push({ t: g.def.name + ' 存在时间锚点冲突', m: '锚定时间早于上一环节结束' });
    });
    e.tasks.filter(function (t) { return t.st === 'blocked'; }).forEach(function (t) { risks.push({ t: t.t, m: '筹备阻塞 · ' + t.owner }); });
    e.awards.filter(function (a) { return a.st === 'risk'; }).forEach(function (a) { risks.push({ t: a.t, m: '奖项有风险' }); });

    /* —— Hero：档期是一等公民，点击日期胶囊即改期 —— */
    var pen = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
    var chip = dated
      ? '<button class="date-chip" data-act="open-tbd" type="button" title="点击改期 · 截止日与里程碑随之重算">' + pen + '<span>' + fmtYMD(dpart(e.date)) + ' ' + wd + '</span></button>'
      : '<button class="date-chip tbd" data-act="open-tbd" type="button">＋ 点击定档期</button>';

    var cd;
    if (!dated) {
      cd = '<div class="cd-label">盛典档期</div><div class="cd-num small">待定</div>' +
        '<button class="btn btn-primary btn-sm" data-act="open-tbd" type="button" style="margin-top:12px">先定档期 →</button>';
    } else if (arch) {
      cd = '<div class="cd-label">' + esc(e.label) + '</div><div class="cd-num small">已归档</div><div class="cd-note">' + fmtYMD(dpart(e.date)) + ' · 素材与流程留存</div>';
    } else if (dn < 0) {
      cd = '<div class="cd-label">' + esc(e.label) + '</div><div class="cd-num small">已举办</div><div class="cd-note">' + fmtYMD(dpart(e.date)) + ' · ' + (-dn) + ' 天前</div>';
    } else if (dn === 0) {
      cd = '<div class="cd-label">' + esc(e.label) + '</div><div class="cd-num small">今日 · 盛典</div><div class="cd-note">' + fmtYMD(dpart(e.date)) + ' · ' + wd + '</div>';
    } else {
      cd = '<div class="cd-label">距盛典还有</div><div class="cd-row"><div class="cd-num">' + dn + '</div><div class="cd-unit">天</div></div><div class="cd-note">' + fmtYMD(dpart(e.date)) + ' · ' + wd + '　<span style="color:var(--wine);cursor:pointer" data-act="open-tbd">改期</span></div>';
    }

    var hero = '<section class="hero">' +
      '<div class="hero-mark">' + esc(markOf(e)) + '</div>' +
      (isGoat ? ornamentSVG() : '') +
      '<div class="hero-inner">' +
      '<div><div class="eyebrow">' + esc(e.label || '') + ' · ' + esc(String(e.short || e.name).split('·')[0].trim()) + '</div>' +
      '<h1 class="hero-title">年度颁奖盛典</h1>' +
      '<p class="hero-sub">年会项目组 · 工作推进平台　｜　流程固定化 · 分工到人 · 节点倒排</p>' +
      '<div class="hero-meta">' + chip + '<span class="sep"></span><span>' + esc(venueTxt(e)) + '</span><span class="sep"></span><span>' + e.stages.length + ' 个阶段 · ' + segAll + ' 个环节</span></div>' +
      '</div><div class="cd">' + cd + '</div></div></section>';

    /* —— 未定档：把「先定档期」摆在最显眼处 —— */
    var guide = (!dated && !arch) ? '<div class="alert" style="margin-top:14px"><span>!</span><div><b>还没定档期</b>　年会日期是整套筹备的「零刻度」：' + e.tasks.length + ' 项筹备的截止日、' + e.milestones.length + ' 个倒排节点、' + e.stages.length + ' 个阶段的日期，都从这一天往前推。' +
      '<button class="btn btn-primary btn-sm" data-act="open-tbd" type="button" style="margin-left:8px">定档期 →</button></div></div>' : '';

    var pSeg = segAll ? Math.round(segDone / segAll * 100) : 0;
    var pTask = e.tasks.length ? Math.round(tDone / e.tasks.length * 100) : 0;
    var pAw = e.awards.length ? Math.round(awDone / e.awards.length * 100) : 0;
    var kpis = '<div class="kpis">' +
      '<div class="kpi"><div class="kpi-label">流程进度<span>环节</span></div><div class="kpi-val">' + segDone + '<small>/ ' + segAll + '</small></div><div class="kpi-sub">完成率 ' + pSeg + '%</div><span class="bar"><i style="width:' + pSeg + '%"></i></span></div>' +
      '<div class="kpi"><div class="kpi-label">筹备清单<span>事项</span></div><div class="kpi-val">' + tDone + '<small>/ ' + e.tasks.length + '</small></div><div class="kpi-sub">剩余 ' + (e.tasks.length - tDone) + ' 项待办</div><span class="bar gold"><i style="width:' + pTask + '%"></i></span></div>' +
      '<div class="kpi"><div class="kpi-label">奖项定稿<span>奖项</span></div><div class="kpi-val">' + awDone + '<small>/ ' + e.awards.length + '</small></div><div class="kpi-sub">待确认 ' + (e.awards.length - awDone) + ' 项</div><span class="bar gold"><i style="width:' + pAw + '%"></i></span></div>' +
      '<div class="kpi"><div class="kpi-label">逾期与风险<span>预警</span></div><div class="kpi-val' + (overdue.length + risks.length > 0 ? ' risk' : '') + '">' + (overdue.length + risks.length) + '<small>项</small></div><div class="kpi-sub">逾期 ' + overdue.length + ' · 风险 ' + risks.length + '</div><span class="bar"><i style="width:' + Math.min(100, (overdue.length + risks.length) * 12) + '%"></i></span></div>' +
      '</div>';

    /* —— 今日聚焦：逾期 → 今天 → 在办 → 三天内；当天有阶段则把未完成环节一并列出 —— */
    var today = new Date();
    var focus = [];
    if (dated && !arch) {
      e.tasks.forEach(function (t) {
        if (t.st === 'done' || t.st === 'blocked') return;
        var di = dueInfo(e, t.off, t.st); if (di.dn === null) return;
        var pri = -1, when = '', urgent = false;
        if (di.dn < 0) { pri = 0; when = '逾期 ' + (-di.dn) + ' 天'; urgent = true; }
        else if (di.dn === 0) { pri = 1; when = '今天'; urgent = true; }
        else if (t.st === 'doing' && di.dn <= 21) { pri = 2; when = offTag(t.off) + ' · 在办'; }
        else if (di.dn <= 5) { pri = 3; when = offTag(t.off); }
        if (pri >= 0) focus.push({ kind: 'task', pri: pri, dn: di.dn, when: when, urgent: urgent, t: t });
      });
      /* 今天到期 / 已过期的倒排节点，也进聚焦 */
      e.milestones.forEach(function (m) {
        if (m.st === 'done') return;
        var mdn = daysFromNow(offDate(e.date, m.off));
        if (mdn > 0) return;
        focus.push({ kind: 'ms', pri: mdn < 0 ? 0 : 1, dn: mdn, when: mdn === 0 ? '今日节点' : '逾期 ' + (-mdn) + ' 天', urgent: true, m: m });
      });
      groups.forEach(function (g) {
        if (daysFromNow(offDate(e.date, g.def.dateOff)) !== 0) return;
        g.sc.rows.forEach(function (r) {
          if (r.seg.st === 'done') return;
          focus.push({ kind: 'seg', pri: 0, dn: 0, when: '今日流程', urgent: true, seg: r.seg, stage: g.def, idx: r.idx, time: toHHMM(r.start) });
        });
      });
      focus.sort(function (a, b) { return a.pri - b.pri || a.dn - b.dn; });
    }
    var focusRows = focus.slice(0, 5).map(function (f) {
      if (f.kind === 'seg') {
        return '<div class="focus-row urgent">' +
          '<span class="focus-when">' + f.when + '</span>' +
          '<div class="focus-main" data-act="goto-seg" data-id="' + f.seg.id + '" data-stage="' + f.stage.id + '">' +
          '<div class="focus-t">' + esc(f.stage.name) + ' · ' + esc(f.seg.t) + '</div>' +
          '<div class="focus-m">' + f.time + ' 开始 · 第 ' + f.idx + ' 项 · ' + esc(f.seg.owner || '待定') + '</div></div>' +
          '<button class="focus-btn" data-act="seg-done" data-id="' + f.seg.id + '" type="button" title="直接标记完成">✓ 完成</button></div>';
      }
      if (f.kind === 'ms') {
        return '<div class="focus-row urgent">' +
          '<span class="focus-when">' + f.when + '</span>' +
          '<div class="focus-main" data-act="goto-ms">' +
          '<div class="focus-t">' + esc(f.m.t) + '</div>' +
          '<div class="focus-m">倒排里程碑 · ' + esc(f.m.owner || '待定') + '</div></div>' +
          '<button class="focus-btn" data-act="ms-done" data-id="' + f.m.id + '" type="button" title="直接标记完成">✓ 完成</button></div>';
      }
      var t = f.t;
      return '<div class="focus-row' + (f.urgent ? ' urgent' : '') + '">' +
        '<span class="focus-when">' + f.when + '</span>' +
        '<div class="focus-main" data-act="goto-task" data-id="' + t.id + '">' +
        '<div class="focus-t">' + esc(t.t) + '</div>' +
        '<div class="focus-m">' + esc(t.g) + ' · ' + esc(t.owner || '待定') + '</div></div>' +
        '<button class="focus-btn" data-act="task-quick" data-id="' + t.id + '" type="button" title="直接标记完成">✓ 完成</button></div>';
    }).join('');

    var focusMeta = dated ? (today.getMonth() + 1) + '.' + today.getDate() + ' ' + weekName(today) + ' · ' + focus.length + ' 项' : '定档后按日聚焦';
    var focusBody;
    if (arch) focusBody = '<div class="focus-empty"><b>✓</b><span>本届已归档，无待办事项。</span></div>';
    else if (!dated) focusBody = '<div class="focus-empty"><b>→</b><span>定了档期，这里每天自动列出：逾期的、今天到期的、在办的，以及当天要走的流程。</span></div>';
    else focusBody = focusRows || '<div class="focus-empty"><b>✓</b><span>今天没有到期或逾期的事项，按右侧「接下来」的节点推进即可。</span></div>';
    var focusCard = '<div class="card"><div class="sec-head"><h2 class="sec-title">今日聚焦</h2><span class="sec-meta">' + focusMeta + '</span></div>' + focusBody +
      (focus.length > 5 ? '<div style="margin-top:10px"><button class="btn btn-sm btn-ghost" data-act="nav" data-view="tasks" type="button">还有 ' + (focus.length - 5) + ' 项 →</button></div>' : '') + '</div>';

    /* —— 三线进度 —— */
    var spHTML = groups.map(function (g) {
      var d = dated ? offDate(e.date, g.def.dateOff) : null;
      var p = g.total ? Math.round(g.done / g.total * 100) : 0;
      var overTxt = g.sc.over ? '<span class="over">超出截止 ' + g.def.limit + '</span>' : '截止 ' + g.def.limit;
      return '<div class="sp" data-act="goto-stage" data-stage="' + g.def.id + '">' +
        '<div class="sp-date">' + (d ? fmtMD(d) + '<b>' + weekName(d) + '</b>' : '—<b>待定档</b>') + '</div>' +
        '<div class="sp-main"><div class="sp-name">' + esc(g.def.name) + '<small>' + esc(g.def.sub || '') + '</small></div>' +
        '<div class="sp-info"><span>' + offTag(g.def.dateOff) + ' · ' + toHHMM(g.sc.start) + ' – ' + toHHMM(g.sc.end) + ' · ' + hdur(g.sc.total) + ' · ' + g.total + ' 个环节</span>' + overTxt + '</div>' +
        '<span class="bar" style="margin-top:8px"><i style="width:' + p + '%"></i></span></div>' +
        '<div class="sp-pct">' + p + '%</div></div>';
    }).join('');
    var sumTotal = 0, sumDurAll = 0, sumIdle = 0, sumOverlap = 0;
    groups.forEach(function (g) { sumTotal += g.sc.total; sumDurAll += g.sc.sumDur; sumIdle += g.sc.idle; sumOverlap += g.sc.overlap; });
    var sumNote = (sumIdle || sumOverlap)
      ? '含锚点空档 ' + hdur(sumIdle) + (sumOverlap ? '、重叠 ' + hdur(sumOverlap) : '') + '，各环节合计 ' + hdur(sumDurAll)
      : '各环节时长合计 = 总时长';
    var totalFoot = '<div class="sp-sum"><span>三场合计总时长</span><b>' + hdur(sumTotal) + '</b><em>' + sumNote + '</em></div>';
    var stagesCard = '<div class="card"><div class="sec-head"><h2 class="sec-title">三线进度</h2><span class="sec-meta">点击进入流程编排 →</span></div>' + spHTML + totalFoot + '</div>';

    /* —— 接下来：下一个倒排节点 + 最近截止 —— */
    var nextMs = null;
    e.milestones.slice().sort(function (a, b) { return a.off - b.off; }).forEach(function (m) {
      if (nextMs || m.st === 'done') return;
      if (dated && !arch && daysFromNow(offDate(e.date, m.off)) < 0) return;
      nextMs = m;
    });
    var nextBig;
    if (nextMs) {
      var nd = dated ? offDate(e.date, nextMs.off) : null;
      var ndn = nd ? daysFromNow(nd) : null;
      var whenTxt;
      if (!nd) whenTxt = '下一个节点 · 档期未定';
      else if (ndn === 0) whenTxt = '下一个节点 · 今天';
      else if (ndn < 0) whenTxt = '下一个节点 · 已过 ' + (-ndn) + ' 天';
      else whenTxt = '下一个节点 · ' + offTag(nextMs.off) + ' · ' + fmtMD(nd) + ' ' + weekName(nd) + ' · 还有 ' + ndn + ' 天';
      nextBig = '<div class="next-big">' +
        '<div class="next-when' + (ndn !== null && ndn <= 3 ? ' soon' : '') + '">' + whenTxt + '</div>' +
        '<div class="next-t" data-act="goto-ms">' + esc(nextMs.t) + '</div>' +
        '<div class="next-m"><span>负责人 · ' + esc(nextMs.owner || '待定') + '</span><span>点击查看全部节点 →</span></div></div>';
    } else {
      nextBig = '<div class="next-big"><div class="next-when">节点</div><div class="next-m"><span>' + (arch ? '本届已归档。' : (!dated ? '定档后自动排出倒排节点。' : '所有里程碑均已完成。')) + '</span></div></div>';
    }
    var nextTasks = dated ? e.tasks.filter(function (t) { return t.st !== 'done' && t.st !== 'blocked'; })
      .map(function (t) { return { t: t, di: dueInfo(e, t.off, t.st) }; })
      .filter(function (x) { return x.di.dn !== null && x.di.dn >= 0; })
      .sort(function (a, b) { return a.di.dn - b.di.dn; }).slice(0, 4) : [];
    var nextRows = nextTasks.map(function (x) {
      return '<div class="next-row" data-act="goto-task" data-id="' + x.t.id + '">' +
        '<span class="nr-d">' + fmtMD(x.di.date) + '</span><span class="nr-t">' + esc(x.t.t) + '</span>' +
        '<span style="font-family:var(--mono);font-size:11px;color:' + (x.di.dn === 0 ? 'var(--wine)' : 'var(--muted)') + '">' + (x.di.dn === 0 ? '今天' : '还有 ' + x.di.dn + ' 天') + '</span></div>';
    }).join('');
    var nextCard = '<div class="card"><div class="sec-head"><h2 class="sec-title">接下来</h2><span class="sec-meta">' + (dated ? '下一个节点 · 最近截止' : '等待定档') + '</span></div>' + nextBig + nextRows + '</div>';

    /* —— 提醒 —— */
    var alerts = '';
    overdue.slice(0, 3).forEach(function (t) { alerts += '<div class="alert" data-act="goto-task" data-id="' + t.id + '" style="cursor:pointer"><span>!</span><div><b>逾期</b>　' + esc(t.t) + '　<span style="opacity:.7">' + esc(t.owner) + '</span></div></div>'; });
    risks.slice(0, 4).forEach(function (r) { alerts += '<div class="alert"><span>!</span><div><b>' + esc(r.t) + '</b><br><span style="opacity:.75;font-size:11.5px">' + esc(r.m) + '</span></div></div>'; });
    if (!alerts) {
      var pendAw = e.awards.filter(function (a) { return a.st !== 'done'; }).length;
      alerts = (pendAw && !arch)
        ? '<div class="alert ok"><span>·</span><div>当前无逾期与风险项。<br><span style="opacity:.75;font-size:11.5px">' + pendAw + ' 个奖项尚未定稿，名单与颁奖嘉宾待确认。</span></div></div>'
        : '<div class="alert ok"><span>·</span><div>当前无逾期与风险项，按倒排节点推进即可。</div></div>';
    }
    var alertCard = '<div class="card"><div class="sec-head"><h2 class="sec-title">提醒</h2><span class="sec-meta">' + (overdue.length + risks.length) + ' 条</span></div>' + alerts + '</div>';

    /* —— 往届归档说明 —— */
    var archCard = arch ? '<div class="card"><div class="sec-head"><h2 class="sec-title">往届归档</h2><span class="sec-meta">' + esc(e.label || '') + '</span></div>' +
      '<p class="hint">本届已归档。三场流程、' + e.awards.length + ' 个奖项、' + e.tasks.length + ' 项筹备、人员分工与倒排节点全部原样保留，作为下一届的母版 —— 新建届次时会自动整套复制。</p>' +
      '<div class="hint" style="margin-top:10px;font-family:var(--mono)">' + (dated ? fmtYMD(dpart(e.date)) + ' 举办 · ' : '') + '数据仅供查阅与复盘</div></div>' : '';

    /* —— 里程碑（横向） —— */
    var msNodes = e.milestones.slice().sort(function (a, b) { return a.off - b.off; }).map(function (m) {
      var md = dated ? offDate(e.date, m.off) : null;
      return '<div class="ms-node ' + m.st + '" data-act="goto-ms">' +
        '<span class="ms-dot"></span><div class="ms-d">' + offTag(m.off) + '</div>' +
        '<div class="ms-t">' + esc(m.t) + '</div><div class="ms-o">' + esc(m.owner) + (md ? ' · ' + fmtMD(md) : '') + '</div></div>';
    }).join('');
    var msCard = '<div class="card" style="margin-top:14px"><div class="sec-head"><h2 class="sec-title">倒排里程碑</h2><span class="sec-meta">以盛典日为 T-0</span></div><div class="ms-strip">' + msNodes + '</div></div>';

    return hero + guide + kpis + '<div class="grid-2"><div class="stack">' + focusCard + stagesCard + '</div><div class="stack">' + nextCard + alertCard + archCard + '</div></div>' + msCard;
  }

  /* ================= 视图：流程编排 ================= */
  function viewFlow() {
    var e = ed();
    if (!e.segments[ui.stage]) ui.stage = e.stages[0].id;
    var st = getStage(e, ui.stage);
    var sc = schedule(e, ui.stage);

    var tabs = e.stages.map(function (s) {
      return '<button class="stage-tab' + (s.id === ui.stage ? ' on' : '') + '" data-act="stage" data-stage="' + s.id + '">' + esc(s.name) + '<small>' + esc(s.sub || '') + '</small></button>';
    }).join('');

    var sd = hasDate(e) ? offDate(e.date, st.dateOff) : null;
    var rest = sc.limit - sc.end;
    var meta = '<div class="stage-meta">' +
      '<button class="date-chip" data-act="open-tbd" type="button" title="改期 · 三个阶段日期、筹备截止日同步重算">' + (sd ? fmtMD(sd) + ' ' + weekName(sd) + ' · ' + offTag(st.dateOff) : '待定档') + '</button>' +
      '<label>起始 <input class="tin" type="text" inputmode="numeric" data-stage-field="start" value="' + esc(st.start) + '" title="阶段开始时间 HH:MM"></label>' +
      '<span>结束 <em class="' + (sc.over ? 'over' : '') + '">' + toHHMM(sc.end) + '</em></span>' +
      '<span>总时长 <em>' + hdur(sc.total) + '</em></span>' +
      '<label>截止 <input class="tin" type="text" inputmode="numeric" data-stage-field="limit" value="' + esc(st.limit) + '" title="阶段最晚结束时间"></label>' +
      '<span class="sm-rest' + (rest < 0 ? ' over' : '') + '">' + (rest < 0 ? '超出 ' + hdur(-rest) : rest === 0 ? '刚好踩线' : '余量 ' + hdur(rest)) + '</span>' +
      '</div>';

    var tl = sc.rows.filter(function (r) { return r.end > r.start; }).map(function (r) {
      var c = TYPE[r.seg.type] || '#8A8274';
      var flex = Math.max(0.4, r.end - r.start);
      return '<div class="tl-seg" style="flex:' + flex + ';background:' + c + ';opacity:.82" title="' + toHHMM(r.start) + '–' + toHHMM(r.end) + '　' + esc(r.seg.t) + '（' + r.seg.dur + ' 分钟）"></div>';
    }).join('');

    var rows = sc.rows.map(function (r) {
      var s = r.seg, c = TYPE[s.type] || '#8A8274';
      return '<div class="seg" draggable="true" data-seg="' + s.id + '" data-act="open-seg" data-id="' + s.id + '" style="--c:' + c + '">' +
        '<span class="seg-grip" title="拖动排序">⋮⋮</span>' +
        '<span class="seg-idx">' + pad(r.idx) + '</span>' +
        '<span class="seg-time"><b>' + toHHMM(r.start) + '</b><i>' + toHHMM(r.end) + '</i></span>' +
        '<span class="seg-main"><span class="seg-title">' + esc(s.t) + '</span><span class="seg-note">' + esc(s.note || '—') + '</span></span>' +
        '<span class="tag" style="color:' + c + ';border-color:' + c + '66;background:' + c + '1a">' + esc(s.type) + '</span>' +
        '<span class="seg-owner" title="' + esc(s.co ? ('协办 / 颁奖：' + s.co) : '') + '">' + esc(s.owner || '待定') + '</span>' +
        '<button class="st ' + s.st + '" data-act="seg-st-cycle" data-id="' + s.id + '" title="' + SEG_ST[s.st] + '，点击切换"></button>' +
        '<span class="seg-dur">' +
        '<button class="dstep" data-act="dur-step" data-id="' + s.id + '" data-d="-5" type="button" title="减 5 分钟（按住 Shift 为 1 分钟）">−</button>' +
        '<input type="number" min="0" max="600" step="1" value="' + (+s.dur || 0) + '" data-dur="' + s.id + '" title="时长（分钟），可直接输入">' +
        '<button class="dstep" data-act="dur-step" data-id="' + s.id + '" data-d="5" type="button" title="加 5 分钟（按住 Shift 为 1 分钟）">＋</button>' +
        durSelect(s) + '</span>' +
        '<span class="seg-ops"><button class="iop" data-act="seg-up" data-id="' + s.id + '" title="上移">↑</button><button class="iop" data-act="seg-down" data-id="' + s.id + '" title="下移">↓</button><button class="iop" data-act="seg-dup" data-id="' + s.id + '" title="复制">⧉</button><button class="iop danger" data-act="seg-del" data-id="' + s.id + '" title="删除">✕</button></span>' +
        '</div>';
    }).join('');

    var warn = '';
    if (sc.over) warn = '<div class="alert" style="margin-top:12px"><span>!</span><div><b>超出阶段截止时间</b>　预计 ' + toHHMM(sc.end) + ' 结束，晚于截止 ' + st.limit + '　—　请压缩时长或提前起始。</div></div>';
    if (sc.conflict) warn += '<div class="alert" style="margin-top:12px"><span>!</span><div><b>时间锚点冲突</b>　有环节锁定的开始时间早于上一环节结束时间。</div></div>';

    /* 总时长口径：本阶段 总时长 = 各环节时长合计（+ 锚点空档 − 锚点重叠）；三场合计同口径 */
    var parts = e.stages.map(function (s2) { return { name: s2.name, sc: schedule(e, s2.id) }; });
    var allTotal = 0; parts.forEach(function (p) { allTotal += p.sc.total; });
    var eqTxt = (sc.idle || sc.overlap)
      ? '总时长 ' + hdur(sc.total) + ' ＝ 环节合计 ' + hdur(sc.sumDur) + (sc.idle ? ' ＋ 锚点空档 ' + hdur(sc.idle) : '') + (sc.overlap ? ' − 锚点重叠 ' + hdur(sc.overlap) : '')
      : '总时长 ' + hdur(sc.total) + ' ＝ 各环节时长合计（改任一条时长，后续自动顺延，总时长同步重算）';
    var sumLine = '<div class="flow-sum">' +
      '<span class="fs-eq' + ((sc.idle || sc.overlap) ? ' warn' : '') + '">' + eqTxt + '</span>' +
      '<span class="fs-all">三场合计 <b>' + hdur(allTotal) + '</b>　' + parts.map(function (p) { return esc(p.name) + ' ' + hdur(p.sc.total); }).join(' · ') + '</span>' +
      '</div>';

    var head = '<div class="page-head"><div><div class="eyebrow">Program</div><h1 class="page-title">流程编排</h1>' +
      '<p class="page-sub">改时长、调顺序、设锚点 —— 每行都能用 − / ＋ 或预设时长直接调：后续环节自动顺延，阶段总时长与三场合计同步重算，奖项矩阵里对应的颁奖时长也跟着变</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="print">打印流程单</button><button class="btn btn-primary" data-act="add-seg">＋ 新增环节</button></div></div>';

    return head + '<div class="stage-bar"><div class="stage-tabs">' + tabs + '</div>' + meta + '</div>' + sumLine +
      '<div class="tl">' + tl + '</div>' + warn +
      '<div class="flow-card"><div class="flow-head"><span></span><span>序号</span><span>时间</span><span>环节 / 要点</span><span>类型</span><span>负责人</span><span>状态</span><span>时长 · 调控</span><span></span></div>' +
      (rows || '<div class="empty">本阶段还没有环节，点击下方添加。</div>') +
      '<div class="add-row" data-act="add-seg">＋ 添加环节</div></div>';
  }

  /* ================= 视图：场地 ================= */
  function kindCls(k) { return k === '主会场' ? 'v-main' : k === '晚宴场' ? 'v-night' : 'v-lot'; }
  function venueDot(st) { return st === 'done' ? 'done' : st === 'hold' ? 'doing' : st === 'risk' ? 'risk' : ''; }
  function seatTxt(seat) { var t = String(seat == null ? '' : seat).trim(); if (!t) return ''; return /^\d+$/.test(t) ? t + ' 座' : t; }
  /* 场地卡片里的「上午场 / 下午场」布局条 */
  function sessCard(v) {
    function row(k, label) {
      var s = v[k] || {}, info = [];
      info.push('<span class="vs-lay' + (s.layout ? '' : ' muted') + '">' + (s.layout ? esc(s.layout) : '布局待定') + '</span>');
      if (s.seat) info.push('<span class="vs-seat">' + esc(seatTxt(s.seat)) + '</span>');
      if (s.zone) info.push('<span class="vs-zone">' + esc(s.zone) + '</span>');
      return '<div class="vs-row"><span class="vs-k">' + label + '</span>' + layoutGlyph(s.layout) + '<span class="vs-info">' + info.join('') + '</span></div>';
    }
    return '<div class="ven-sess">' + row('am', '上午场') + row('pm', '下午场') + '</div>';
  }
  function sessBox(v, k, t) {
    var s = v[k] || {};
    return '<div class="sess-box">' +
      '<div class="sb-h"><b>' + t + '</b><span class="sb-glyph" data-glyph="' + k + '">' + layoutGlyph(s.layout) + '</span></div>' +
      '<div class="field"><label>布局</label><select class="sel" data-vs="' + k + '" data-vsf="layout">' + layoutOpts(s.layout) + '</select></div>' +
      '<div class="field"><label>座位 / 桌数</label><input class="inp" data-vs="' + k + '" data-vsf="seat" value="' + esc(s.seat || '') + '" placeholder="如 500 或 50 桌"></div>' +
      '<div class="field" style="margin-bottom:2px"><label>区域 / 厅名</label><input class="inp" data-vs="' + k + '" data-vsf="zone" value="' + esc(s.zone || '') + '" placeholder="如 三楼宴会厅 A 区"></div>' +
      '</div>';
  }

  function viewVenue() {
    var e = ed();
    var list = (e.venues || []).slice();
    list.sort(function (a, b) { return (b.main ? 1 : 0) - (a.main ? 1 : 0); });
    var main = mainVenue(e);
    var signed = list.filter(function (v) { return v.st === 'done'; }).length;
    var holding = list.filter(function (v) { return v.st === 'hold'; }).length;

    var head = '<div class="page-head"><div><div class="eyebrow">Venue</div><h1 class="page-title">场地</h1>' +
      '<p class="page-sub">逐条登记候选场地 —— 地址、容量、报价、考察状态，并把「上午场 / 下午场」各自的会场布局、座位桌数、所在厅区记清楚；选定的一家「设为主场」，首页与各处标题即以它为准</p></div>' +
      '<div class="head-actions"><button class="btn btn-primary" data-act="add-venue" type="button">＋ 添加场地</button></div></div>';

    var stats = '<div class="kpis" style="margin-top:0;margin-bottom:14px">' +
      '<div class="kpi"><div class="kpi-label">候选场地<span>数量</span></div><div class="kpi-val">' + list.length + '<small>个</small></div><div class="kpi-sub">' + (main ? '主场 · ' + esc(main.name) : '尚未指定主场') + '</div></div>' +
      '<div class="kpi"><div class="kpi-label">已签约<span>已落定</span></div><div class="kpi-val">' + signed + '<small>个</small></div><div class="kpi-sub">已预订 ' + holding + ' 个</div></div>' +
      '<div class="kpi"><div class="kpi-label">主场容量<span>人数</span></div><div class="kpi-val" style="font-size:24px">' + (main && main.cap ? esc(main.cap) : '—') + '</div><div class="kpi-sub">' + (main && main.addr ? esc(main.addr) : '地址待补充') + '</div></div>' +
      '<div class="kpi"><div class="kpi-label">主场对接<span>联系人</span></div><div class="kpi-val" style="font-size:22px">' + (main && main.contact ? esc(main.contact) : '—') + '</div><div class="kpi-sub">' + (main && main.phone ? esc(main.phone) : '电话待补充') + '</div></div>' +
      '</div>';

    var cards = list.map(function (v) {
      var line1 = v.addr ? '<div class="ven-addr">' + esc(v.addr) + '</div>' : '<div class="ven-addr muted">地址待补充</div>';
      var facts = [];
      if (v.cap) facts.push('<span>容纳 <b>' + esc(v.cap) + '</b></span>');
      if (v.cost) facts.push('<span>费用 <b>' + esc(v.cost) + '</b></span>');
      if (v.contact || v.phone) facts.push('<span>对接 <b>' + esc([v.contact, v.phone].filter(Boolean).join(' · ')) + '</b></span>');
      return '<div class="ven-card' + (v.main ? ' is-main' : '') + '" data-act="open-venue" data-id="' + v.id + '">' +
        '<div class="ven-top">' +
        '<span class="venue-pill ' + kindCls(v.kind) + '">' + esc(v.kind) + '</span>' +
        '<span class="ven-st"><span class="st-dot ' + venueDot(v.st) + '"></span>' + VEN_ST[v.st] + '</span>' +
        '<button class="ven-star' + (v.main ? ' on' : '') + '" data-act="venue-main" data-id="' + v.id + '" type="button" title="' + (v.main ? '已是主场' : '设为主场') + '">' + (v.main ? '★ 主场' : '☆ 设为') + '</button>' +
        '</div>' +
        '<div class="ven-name">' + esc(v.name) + '</div>' + line1 + sessCard(v) +
        '<div class="ven-facts">' + (facts.join('') || '<span class="muted">容量 / 费用 / 对接人待补充</span>') + '</div>' +
        (v.note ? '<div class="ven-note">' + esc(v.note) + '</div>' : '') +
        '</div>';
    }).join('');

    var body = list.length
      ? '<div class="ven-grid">' + cards + '</div>'
      : '<div class="card"><div class="empty">还没有登记场地。点右上角「＋ 添加场地」，先把候选酒店 / 会场记下来，考察后再把选定的一家设为「主场」。</div></div>';

    return head + stats + body;
  }

  /* ================= 视图：奖项矩阵 ================= */
  function viewAwards() {
    var e = ed();
    var f = ui.awardFilter;
    var list = e.awards.filter(function (a) {
      if (f === 'all') return true;
      if (f === 'main' || f === 'night') return a.venue === f;
      if (f === 'lot') return a.cat === '抽奖';
      if (f === 'pend') return a.st !== 'done';
      return true;
    });
    var totalDur = list.reduce(function (s, a) { return s + (+a.dur || 0); }, 0);
    var done = e.awards.filter(function (a) { return a.st === 'done'; }).length;
    var pend = e.awards.length - done;
    var risky = e.awards.filter(function (a) { return a.st === 'risk'; }).length;
    var chairs = {};
    e.awards.forEach(function (a) { String(a.guests || '').split(/[、,，\/]/).forEach(function (g) { g = g.trim(); if (g && g !== '—' && g.length <= 5) chairs[g] = 1; }); });
    /* 环节时段表：用于把每个奖项的「流程时段」标出来（与流程编排同源） */
    var segRow = {};
    e.stages.forEach(function (st) { schedule(e, st.id).rows.forEach(function (r) { segRow[r.seg.id] = { stage: st, r: r }; }); });
    var linked = e.awards.filter(function (a) { return a.segId && segRow[a.segId]; }).length;

    var chips = [['all', '全部', e.awards.length], ['main', '主会场', e.awards.filter(function (a) { return a.venue === 'main'; }).length], ['night', '晚宴场', e.awards.filter(function (a) { return a.venue === 'night'; }).length], ['lot', '抽奖', e.awards.filter(function (a) { return a.cat === '抽奖'; }).length], ['pend', '待确认', e.awards.filter(function (a) { return a.st !== 'done'; }).length]]
      .map(function (c) { return '<button class="chip' + (f === c[0] ? ' on' : '') + '" data-act="award-filter" data-f="' + c[0] + '">' + c[1] + '<b>' + c[2] + '</b></button>'; }).join('');

    var rows = list.map(function (a) {
      var v = a.cat === '抽奖' ? '<span class="venue-pill v-lot">抽奖</span>' : (a.venue === 'main' ? '<span class="venue-pill v-main">主会场</span>' : '<span class="venue-pill v-night">晚宴场</span>');
      var dotCls = a.st === 'done' ? 'done' : a.st === 'doing' ? 'doing' : a.st === 'risk' ? 'risk' : '';
      var lk = a.segId ? segRow[a.segId] : null;
      var timeCell = lk
        ? '<span class="mono">' + toHHMM(lk.r.start) + '–' + toHHMM(lk.r.end) + '</span><span class="dim" style="margin-left:6px">' + (+a.dur || 0) + '′</span>'
        : '<span class="dim" title="与其他奖项共用流程环节，时长仅作计划参考">—</span><span class="dim" style="margin-left:6px">' + (+a.dur || 0) + '′</span>';
      return '<tr data-act="open-award" data-id="' + a.id + '">' +
        '<td class="tt">' + esc(a.t) + '</td><td class="dim">' + esc(a.cat) + '</td><td>' + v + '</td>' +
        '<td class="dim">' + esc(a.slots || '—') + '</td><td class="dim">' + esc(a.guests || '—') + '</td>' +
        '<td>' + timeCell + '</td>' +
        '<td><span class="st-dot ' + dotCls + '"></span> <span class="dim" style="margin-left:4px">' + AW_ST[a.st] + '</span></td></tr>';
    }).join('');

    var head = '<div class="page-head"><div><div class="eyebrow">Awards</div><h1 class="page-title">奖项矩阵</h1>' +
      '<p class="page-sub">一个奖项一行：名额、颁奖嘉宾、定稿状态 —— 时长与流程编排双向联动：改流程里的颁奖环节，这里的时间跟着变；改这里的时长，流程随之顺延、总时长重算</p></div></div>';

    var stats = '<div class="stats-row">' +
      '<div class="kpi"><div class="kpi-label">奖项总数</div><div class="kpi-val">' + e.awards.length + '<small>项</small></div><div class="kpi-sub">主会场 ' + e.awards.filter(function (a) { return a.venue === 'main'; }).length + ' · 晚宴场 ' + e.awards.filter(function (a) { return a.venue === 'night'; }).length + '</div></div>' +
      '<div class="kpi"><div class="kpi-label">已定稿</div><div class="kpi-val">' + done + '<small>/ ' + e.awards.length + '</small></div><div class="kpi-sub">待确认 ' + pend + ' 项</div><span class="bar gold"><i style="width:' + Math.round(done / (e.awards.length || 1) * 100) + '%"></i></span></div>' +
      '<div class="kpi"><div class="kpi-label">当前筛选时长</div><div class="kpi-val">' + hdur(totalDur) + '</div><div class="kpi-sub">' + list.length + ' 项 · ' + linked + ' 项已与流程环节联动</div></div>' +
      '<div class="kpi"><div class="kpi-label">颁奖嘉宾</div><div class="kpi-val">' + Object.keys(chairs).length + '<small>人</small></div><div class="kpi-sub">' + (risky ? ('<span style="color:#B33124">' + risky + ' 项有风险</span>') : '按奖项逐一对接') + '</div></div>' +
      '</div>';

    return head + stats + '<div class="filters">' + chips + '</div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>奖项</th><th>类别</th><th>场次</th><th>名额</th><th>颁奖嘉宾</th><th>流程时段 · 时长</th><th>状态</th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="7"><div class="empty">没有符合条件的奖项。</div></td></tr>') + '</tbody></table></div>';
  }

  /* ================= 视图：筹备清单 ================= */
  function viewTasks() {
    var e = ed();
    var f = ui.taskFilter, ph = ui.taskPhase || 'all';
    var base = e.tasks.filter(function (t) { return f === 'all' || t.g === f; });
    var list = base.filter(function (t) { return ph === 'all' || taskPhase(t) === ph; });
    var done = e.tasks.filter(function (t) { return t.st === 'done'; }).length;
    var doing = e.tasks.filter(function (t) { return t.st === 'doing'; }).length;
    var blocked = e.tasks.filter(function (t) { return t.st === 'blocked'; }).length;
    var todo = e.tasks.length - done - doing - blocked;

    /* 三个阶段：会前准备 / 会中 / 会后（由截止日相对盛典日的天数推出） */
    var pbar = '<div class="phase-bar">' + PHASES.map(function (p) {
      var arr = p.k === 'all' ? base : base.filter(function (t) { return taskPhase(t) === p.k; });
      var dn = arr.filter(function (t) { return t.st === 'done'; }).length;
      var pct2 = arr.length ? Math.round(dn / arr.length * 100) : 0;
      return '<button class="pb pb-' + p.k + (ph === p.k ? ' on' : '') + '" data-act="task-phase" data-f="' + p.k + '" type="button" title="' + esc(PH_DESC[p.k] || '') + '">' +
        '<span class="pb-top"><span class="pb-t">' + p.t + '</span><span class="pb-n">' + arr.length + '<i>项</i></span></span>' +
        '<span class="pb-sub">已完成 ' + dn + ' · 待办 ' + (arr.length - dn) + '</span>' +
        '<span class="pb-bar"><i style="width:' + pct2 + '%"></i></span>' +
        '<span class="pb-desc">' + esc(PH_DESC[p.k] || '') + '</span></button>';
    }).join('') + '</div>';

    var phaseSet = e.tasks.filter(function (t) { return ph === 'all' || taskPhase(t) === ph; });
    var chips = [['all', '全部', phaseSet.length]].concat(TASK_GROUPS.map(function (g) { return [g, g, phaseSet.filter(function (t) { return t.g === g; }).length]; }))
      .map(function (c) { return '<button class="chip' + (f === c[0] ? ' on' : '') + '" data-act="task-filter" data-f="' + c[0] + '">' + c[1] + '<b>' + c[2] + '</b></button>'; }).join('');

    var cols = [{ k: 'todo', t: '待启动' }, { k: 'doing', t: '进行中' }, { k: 'done', t: '已完成' }, { k: 'blocked', t: '阻塞' }];
    var kanban = cols.map(function (c) {
      var items = list.filter(function (t) { return t.st === c.k; });
      var cards = items.map(function (t) {
        var di = dueInfo(e, t.off, t.st), tp = taskPhase(t);
        return '<div class="kcard" draggable="true" data-task="' + t.id + '" data-act="open-task" data-id="' + t.id + '">' +
          '<div class="kcard-top"><span class="ktags"><span class="kg">' + esc(t.g) + '</span><span class="kph kph-' + tp + '">' + PH_SHORT[tp] + '</span></span><span class="kdue' + (di.over ? ' over' : di.now ? ' now' : '') + '">' + di.label + '</span></div>' +
          '<div class="kcard-t">' + esc(t.t) + '</div>' +
          '<div class="kcard-f"><span>' + esc(t.owner) + '</span>' +
          '<span style="display:flex;align-items:center;gap:6px"><span class="kdue-badge">' + (di.date ? fmtMD(di.date) : '待定档') + '</span>' +
          (t.st === 'done' ? '' : '<button class="kcard-go" data-act="task-quick" data-id="' + t.id + '" type="button" title="标记完成">✓</button>') +
          '</span></div></div>';
      }).join('');
      var dot = c.k === 'doing' ? 'doing' : c.k === 'done' ? 'done' : c.k === 'blocked' ? 'risk' : '';
      return '<div class="kcol' + (c.k === 'done' ? '' : '') + '" data-col="' + c.k + '">' +
        '<div class="kcol-head"><span class="kl"><span class="st-dot ' + dot + '"></span>' + c.t + '</span><b>' + items.length + '</b></div>' +
        '<div class="kcol-hint">' + (c.k === 'blocked' ? '被卡住的事项拖到这里，总览会亮红灯' : c.k === 'done' ? '已完成自动从待办中移出' : '拖动卡片切换状态') + '</div>' +
        (cards || '<div class="kcol-empty">— 暂无 —</div>') + '</div>';
    }).join('');

    var pct = e.tasks.length ? Math.round(done / e.tasks.length * 100) : 0;
    var head = '<div class="page-head"><div><div class="eyebrow">Checklist</div><h1 class="page-title">筹备清单</h1>' +
      '<p class="page-sub">按「会前准备 / 会中 / 会后」三个阶段划分，再按分组筛选：谁负责、什么时候截止（以盛典日倒推），拖到对应列即可更新状态</p></div>' +
      '<div class="head-actions"><button class="btn btn-primary" data-act="add-task">＋ 新增事项</button></div></div>';

    var strip = '<div class="card" style="margin-bottom:14px;padding:16px 20px"><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px">' +
      '<div style="font-size:12.5px;color:var(--ink-2)">已完成 <b style="font-family:var(--mono);color:var(--wine);font-weight:600">' + done + '</b> / ' + e.tasks.length + '　·　进行中 ' + doing + '　·　待启动 ' + todo + '　·　阻塞 ' + blocked + '</div>' +
      '<div style="font-family:var(--mono);font-size:12px;color:var(--gold-3)">' + pct + '%</div></div><span class="bar gold"><i style="width:' + pct + '%"></i></span></div>';

    return head + strip + pbar + '<div class="filters">' + chips + '</div><div class="kanban" id="kanban">' + kanban + '</div>';
  }

  /* ================= 视图：人员分工 ================= */
  function viewCrew() {
    var e = ed();
    var cards = e.crew.map(function (g) {
      var members = g.members.map(function (m) {
        return '<div class="crew-m">' +
          '<span class="avatar">' + esc((m.name || '·').trim().charAt(0)) + '</span>' +
          '<input class="gin cm-name" data-crew="mname" data-gid="' + g.id + '" data-mid="' + m.id + '" value="' + esc(m.name) + '" placeholder="姓名">' +
          '<input class="gin cm-role" data-crew="mrole" data-gid="' + g.id + '" data-mid="' + m.id + '" value="' + esc(m.role) + '" placeholder="职责">' +
          '<button class="iop danger" data-act="del-member" data-gid="' + g.id + '" data-mid="' + m.id + '" title="移除">✕</button></div>';
      }).join('');
      return '<div class="crew-card">' +
        '<div class="crew-h"><input class="gin crew-g" style="flex:1;min-width:0" data-crew="g" data-gid="' + g.id + '" value="' + esc(g.g) + '"><span class="crew-n">' + g.members.length + ' 人</span></div>' +
        '<input class="gin crew-duty" data-crew="duty" data-gid="' + g.id + '" value="' + esc(g.duty) + '">' +
        '<div>' + members + '</div>' +
        '<button class="crew-add" data-act="add-member" data-gid="' + g.id + '">＋ 添加成员</button></div>';
    }).join('');

    var head = '<div class="page-head"><div><div class="eyebrow">Crew</div><h1 class="page-title">人员分工</h1>' +
      '<p class="page-sub">统筹、主持、礼仪、技术、宣传、校区联络 —— 直接点文字即可修改，分组即责任人清单</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="add-group">＋ 新增组别</button></div></div>';

    return head + '<div class="crew-grid">' + cards + '</div>';
  }

  /* ================= 视图：倒排里程碑 ================= */
  function viewMs() {
    var e = ed();
    var dated = hasDate(e);
    var list = e.milestones.slice().sort(function (a, b) { return a.off - b.off; });
    var items = list.map(function (m) {
      var d = dated ? offDate(e.date, m.off) : null;
      var isToday = !!d && !e.archived && daysFromNow(d) === 0;
      var dateCtl = d
        ? '<input class="gin vms-date" type="date" data-msd="' + m.id + '" value="' + fmtISO(d) + '" title="点开即可改期：自动换算为相对盛典日的 D-N">'
        : '<span class="vms-nodate">待定档</span>';
      return '<div class="vms-item ' + m.st + '">' +
        '<div class="vms-d">' + dateCtl + '<b>' + offTag(m.off) + '</b>' + (isToday ? '<span class="vms-today">今天</span>' : '') + '</div>' +
        '<button class="vms-dot" data-act="ms-cycle" data-id="' + m.id + '" title="' + ({ todo: '待启动', doing: '进行中', done: '已完成', risk: '风险' }[m.st] || '') + '，点击切换"></button>' +
        '<div class="vms-body"><input class="gin vms-t" data-ms="t" data-id="' + m.id + '" value="' + esc(m.t) + '">' +
        '<input class="gin vms-o" data-ms="owner" data-id="' + m.id + '" value="' + esc(m.owner) + '"></div>' +
        '<button class="iop danger" data-act="ms-del" data-id="' + m.id + '" title="删除">✕</button></div>';
    }).join('');

    var head = '<div class="page-head"><div><div class="eyebrow">Milestones</div><h1 class="page-title">倒排里程碑</h1>' +
      '<p class="page-sub">以盛典日为 T-0 向前倒排；每个节点的日期都能直接点开手动改，改完自动换算成相对盛典日的 D-N（列表按新日期重排）；改届次日期，全部节点按各自 D-N 跟着重排</p></div>' +
      '<div class="head-actions"><button class="btn btn-primary" data-act="add-ms">＋ 新增节点</button></div></div>';

    var chip = dated
      ? '<button class="date-chip" data-act="open-tbd" type="button" title="改期 · 全部节点自动重排">' + fmtYMD(dpart(e.date)) + ' ' + weekName(dpart(e.date)) + '</button>'
      : '<button class="date-chip tbd" data-act="open-tbd" type="button">＋ 先定档期</button>';
    return head + '<div class="card"><div class="sec-head"><h2 class="sec-title">' + esc(e.label) + '</h2><span class="sec-meta" style="display:flex;align-items:center;gap:8px">' + chip + '<span>' + e.milestones.length + ' 个节点</span></span></div><div class="vms">' + (items || '<div class="empty">暂无里程碑。</div>') + '</div></div>';
  }

  /* ================= 视图：数据与协作 ================= */
  function clCard() {
    var s = (!CL.ready && !CL.err) ? '正在连接云端…' : (!CL.on ? '未连接 · ' + (CL.err || '重试中') : ((CL.dirty || CL.pushing) ? '正在保存…' : '已连接 · 实时同步中'));
    var hist = CL.hist.map(function (h) {
      return '<div class="cl-hist-row"><span class="cl-rev">v' + h.rev + '</span><span class="cl-who">' + esc(h.who || '—') + '</span><span class="cl-at">' + clDay(h.created_at) + '</span><button class="btn btn-sm" data-act="cl-restore" data-id="' + h.id + '" type="button">恢复</button></div>';
    }).join('');
    return '<div class="card"><div class="sec-head"><h2 class="sec-title">云端实时协作</h2><span class="sec-meta"><span class="dot' + (!CL.on && CL.err ? ' bad' : !CL.on ? ' off' : '') + '"></span> ' + esc(s) + '</span></div>' +
      '<p class="hint" style="margin-bottom:12px">数据放在云端：<b>打开页面就是最新版本</b>。每 3 秒检查一次，同事一改，这边自动更新并提示是谁改的；你自己的修改停下约 0.7 秒后自动上传。两人同时改不同条目会自动合并，不会互相覆盖。</p>' +
      '<div class="cl-grid">' +
      '<div class="cl-cell"><span>当前版本</span><b>' + (CL.rev ? 'v' + CL.rev : '—') + '</b></div>' +
      '<div class="cl-cell"><span>最近同步</span><b>' + (CL.lastAt ? clTime(CL.lastAt) : '—') + '</b></div>' +
      '<div class="cl-cell"><span>最近修改</span><b>' + esc(CL.lastBy || '—') + (CL.byMe ? '（我）' : '') + '</b></div>' +
      '</div>' +
      '<div class="field" style="margin-top:13px;margin-bottom:6px"><label>你在云端的署名（同事看到是谁改的）</label>' +
      '<div style="display:flex;gap:8px"><input class="inp who-in" id="clWhoIn" value="' + esc(CL.who) + '" placeholder="如 张影影" maxlength="12" autocomplete="off"><button class="btn btn-sm" data-act="cl-who-save" type="button" style="flex:none">保存署名</button></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 2px"><button class="btn btn-sm" data-act="cl-refresh" type="button">立即从云端刷新</button><button class="btn btn-sm" data-act="cl-push" type="button">立即上传本机修改</button></div>' +
      '<div class="sec-head" style="margin-top:18px;margin-bottom:8px"><h2 class="sec-title" style="font-size:13px">历史版本 · 最近 40 次</h2><span class="sec-meta">可回滚</span></div>' +
      '<div class="cl-hist">' + (hist || '<div class="hint" style="padding:10px 12px">' + (CL.histBusy ? '正在读取历史版本…' : '暂无历史记录') + '</div>') + '</div>' +
      '</div>';
  }

  function viewSync() {
    var e = ed();
    var c = state.sync;
    var bytes = 0; try { bytes = new Blob([JSON.stringify(state)]).size; } catch (err) { }
    var head = '<div class="page-head"><div><div class="eyebrow">Data & Team</div><h1 class="page-title">数据与协作</h1>' +
      '<p class="page-sub">' + (cloudMode ? '数据存在云端、多台设备实时同步；本机另存一份缓存，断网也能打开' : '默认保存在本机浏览器；需要多人共用同一份进度时，连接一个 GitHub 仓库作为共享数据文件') + '</p></div></div>';

    var c1 = '<div class="card"><div class="sec-head"><h2 class="sec-title">数据与备份</h2><span class="sec-meta">' + (bytes / 1024).toFixed(1) + ' KB</span></div>' +
      '<p class="hint" style="margin-bottom:14px">当前届次「' + esc(e.name) + '」' + (cloudMode ? '以云端为准，每次修改即时写入本机缓存（localStorage）作离线备份；也可导出快照另存。' : '的数据随每次修改即时写入本机浏览器（localStorage）。换设备、清缓存前请导出快照。') + '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
      '<button class="btn btn-primary" data-act="export">导出快照 JSON</button>' +
      '<button class="btn" data-act="import">导入快照</button>' +
      '<button class="btn" data-act="edit-edition">编辑本届信息</button>' +
      '<button class="btn btn-danger" data-act="reset-edition">重置本届为模板</button>' +
      '</div>' +
      '<div class="code">存储位置　浏览器 localStorage · nhwb_v1<br>届次数量　' + Object.keys(state.editions).length + ' 个<br>最近保存　' + (state.savedAt ? new Date(state.savedAt).toLocaleString('zh-CN') : '—') + '</div>' +
      '<input type="file" id="importFile" accept="application/json,.json" style="display:none">' +
      '</div>';

    var c2 = '<div class="card"><div class="sec-head"><h2 class="sec-title">团队同步 · GitHub</h2><span class="sec-meta">可选</span></div>' +
      '<p class="hint" style="margin-bottom:14px">把工作台数据存进一个仓库的 JSON 文件：同事打开同一网址 → 点「拉取」即得最新进度；各自修改后「推送」合并。需填写拥有该仓库写权限的 Fine-grained Token（仅保存在本机）。</p>' +
      '<div class="frow" style="margin-bottom:0">' +
      '<div class="field"><label>仓库所有者 OWNER</label><input class="inp" id="syOwner" value="' + esc(c.owner) + '" placeholder="例如 Echo-csj"></div>' +
      '<div class="field"><label>仓库名 REPO</label><input class="inp" id="syRepo" value="' + esc(c.repo) + '" placeholder="例如 annual-gala"></div></div>' +
      '<div class="frow-3 frow" style="margin-bottom:0">' +
      '<div class="field"><label>分支</label><input class="inp" id="syBranch" value="' + esc(c.branch) + '" placeholder="main"></div>' +
      '<div class="field"><label>文件路径</label><input class="inp" id="syPath" value="' + esc(c.path) + '" placeholder="data/gala.json"></div>' +
      '<div class="field"><label>自动推送</label><div class="seg-ctl"><button data-act="sy-auto" data-v="1" class="' + (c.auto ? 'on' : '') + '">开启</button><button data-act="sy-auto" data-v="0" class="' + (!c.auto ? 'on' : '') + '">关闭</button></div></div></div>' +
      '<div class="field"><label>访问令牌 TOKEN</label><input class="inp" id="syToken" type="password" value="' + esc(c.token) + '" placeholder="github_pat_… 或 gho_…" autocomplete="off"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-primary" data-act="gh-pull">拉取远端</button>' +
      '<button class="btn" data-act="gh-push">推送到远端</button>' +
      '</div>' +
      '<div class="status-row" id="syStatus"><span class="dot ' + (c.owner && c.repo && c.token ? (c.ok === false ? 'bad' : '') : 'off') + '"></span>' +
      (c.owner && c.repo && c.token ? (c.ok === false ? '连接异常，请检查仓库与令牌权限' : '已连接 · ' + esc(c.owner) + '/' + esc(c.repo)) : '未连接 · 当前仅本机保存') +
      (c.last ? ' · 上次同步 ' + new Date(c.last).toLocaleString('zh-CN') : '') + '</div>' +
      '<p class="hint" style="margin-top:12px">冲突保护：推送前会比对远端版本，若同事已先推送，会提示先「拉取」再改，避免互相覆盖。</p>' +
      '</div>';

    var c3 = '<div class="card"><div class="sec-head"><h2 class="sec-title">快捷操作</h2><span class="sec-meta">少点几下</span></div>' +
      '<div class="klist">' +
      '<div><span class="kbd">点日期</span>首页日期胶囊 = 改期；筹备截止、里程碑、阶段日期全部自动重算<span>一处改，处处算</span></div>' +
      '<div><span class="kbd">✓</span>今日聚焦 / 看板卡片上的 ✓，一键标记完成<span>不用开抽屉</span></div>' +
      '<div><span class="kbd">⌘ K</span>全局搜索（环节 / 奖项 / 筹备 / 人员 / 节点）<span>Ctrl+K 同效</span></div>' +
      '<div><span class="kbd">⌘ 1–8</span>快速切换模块<span>对应侧栏顺序</span></div>' +
      '<div><span class="kbd">N</span>在流程编排中新增环节<span>仅流程页生效</span></div>' +
      '<div><span class="kbd">Esc</span>关闭抽屉 / 搜索面板<span></span></div>' +
      '<div><span class="kbd">拖动</span>流程行可拖动排序；看板卡片可拖动换列<span></span></div>' +
      '</div></div>';

    var c4 = '<div class="card"><div class="sec-head"><h2 class="sec-title">模板说明</h2><span class="sec-meta">v1.1</span></div>' +
      '<p class="hint">流程与奖项依据 2024 财年三份原始文档整理：<code>年度颁奖盛典流程</code>、<code>年会上半场主持稿</code>、<code>年会下半场主持稿</code>。文档中未标注时长的环节按主持稿篇幅估算，均可在「流程编排」中直接调整；调整后的时长会随届次保留，成为下一年的固定模板。</p>' +
      '<div class="code" style="margin-top:12px">会前筹备（T-1）　14:00 起 · ' + (e.segments.prep || []).length + ' 个环节<br>主会场 · 颁奖盛典　08:30 起 · ' + (e.segments.main || []).length + ' 个环节<br>晚宴场 · 盛典之夜　18:00 起 · ' + (e.segments.night || []).length + ' 个环节<br>奖项矩阵　' + e.awards.length + ' 项（含 ' + e.awards.filter(function (a) { return a.cat === '抽奖'; }).length + ' 项抽奖）<br>筹备清单　' + e.tasks.length + ' 项 · 7 个分组</div></div>';

    if (cloudMode) {
      return head + '<div class="sync-grid"><div class="stack">' + clCard() + c1 + c3 + '</div><div class="stack">' + c4 + '</div></div>';
    }
    return head + '<div class="sync-grid"><div class="stack">' + c1 + c3 + '</div><div class="stack">' + c2 + c4 + '</div></div>';
  }

  /* ================= 抽屉 ================= */
  function statusCtl(act, cur, map, order, id) {
    return '<div class="seg-ctl">' + order.map(function (k) {
      return '<button class="' + (cur === k ? 'on' : '') + '" data-act="' + act + '" data-v="' + k + '" data-id="' + esc(id) + '" type="button">' + map[k] + '</button>';
    }).join('') + '</div>';
  }

  function drawerSeg(id) {
    var e = ed(); var f = findSeg(e, id); if (!f) return '';
    var s = f.seg, st = f.stage; var sc = schedule(e, st.id); var row = null;
    sc.rows.forEach(function (r) { if (r.seg.id === id) row = r; });
    var opts = Object.keys(TYPE).map(function (t) { return '<option' + (t === s.type ? ' selected' : '') + '>' + t + '</option>'; }).join('');
    return '<div class="dw-head"><div><div class="dw-kicker">环节 · ' + esc(st.name) + '</div><div class="dw-title" id="dwTitle">' + esc(s.t) + '</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<div class="field"><label>环节名称</label><input class="inp" data-f="t" value="' + esc(s.t) + '"></div>' +
      '<div class="frow"><div class="field"><label>类型</label><select class="sel" data-f="type">' + opts + '</select></div>' +
      '<div class="field"><label>时长（分钟）</label><div class="dur-ctl">' +
      '<button class="dstep lg" data-act="dur-step" data-id="' + s.id + '" data-d="-5" type="button" title="减 5 分钟（按住 Shift 为 1 分钟）">−</button>' +
      '<input class="inp" type="number" min="0" max="600" data-f="dur" value="' + (+s.dur || 0) + '">' +
      '<button class="dstep lg" data-act="dur-step" data-id="' + s.id + '" data-d="5" type="button" title="加 5 分钟（按住 Shift 为 1 分钟）">＋</button>' +
      '</div></div></div>' +
      '<div class="field" style="margin-top:-7px"><div class="dur-presets" data-presets="' + s.id + '">' + DUR_PRESETS.map(function (p) {
        return '<button class="dp-chip' + ((+s.dur || 0) === p ? ' on' : '') + '" data-act="dur-preset" data-id="' + s.id + '" data-v="' + p + '" type="button">' + p + '′</button>';
      }).join('') + '</div></div>' +
      '<div class="field"><label>负责人</label><input class="inp" data-f="owner" value="' + esc(s.owner || '') + '" placeholder="谁对这一段负责"></div>' +
      '<div class="field"><label>协办 / 颁奖嘉宾</label><input class="inp" data-f="co" value="' + esc(s.co || '') + '" placeholder="配合人员、颁奖人"></div>' +
      '<div class="field"><label>状态</label>' + statusCtl('seg-st', s.st, SEG_ST, ['todo', 'doing', 'done', 'risk'], s.id) + '</div>' +
      '<div class="field"><label>时间锚点（留空 = 自动顺延）</label><input class="inp" data-f="anchor" value="' + esc(s.anchor || '') + '" placeholder="HH:MM，例如 10:00"></div>' +
      '<div class="hint" id="dwTime" style="margin:-6px 0 16px">' + (row ? toHHMM(row.start) + ' – ' + toHHMM(row.end) + ' · 位于 ' + esc(st.name) + ' 第 ' + row.idx + ' 位' : '') + '</div>' +
      '<div class="field"><label>要点 / 备注</label><textarea class="txa" data-f="note" placeholder="主持词要点、名单顺序、物料提醒…">' + esc(s.note || '') + '</textarea></div>' +
      '</div>' +
      '<div class="dw-foot"><button class="btn btn-danger btn-sm" data-act="seg-del" data-id="' + s.id + '" type="button">删除环节</button>' +
      '<div style="display:flex;gap:6px"><button class="btn btn-sm" data-act="seg-up" data-id="' + s.id + '" type="button">↑ 上移</button><button class="btn btn-sm" data-act="seg-down" data-id="' + s.id + '" type="button">↓ 下移</button><button class="btn btn-sm" data-act="seg-dup" data-id="' + s.id + '" type="button">复制</button></div></div>';
  }

  function drawerAward(id) {
    var e = ed(); var a = findAward(e, id); if (!a) return '';
    var cats = AW_CATS.map(function (c) { return '<option' + (c === a.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('');
    var lk = awLink(e, a);
    var linkTxt = lk
      ? '已与流程联动：' + esc(lk.stage.name) + ' · 第 ' + lk.row.idx + ' 项「' + esc(lk.seg.t) + '」' + toHHMM(lk.row.start) + '–' + toHHMM(lk.row.end) + '。改这里的时长，该环节同步变、后续顺延；改流程，这里也跟着变。'
      : '该奖项未单独对应流程环节（与其他奖项合用同一环节），此处时长仅作计划参考，不影响流程排期。';
    return '<div class="dw-head"><div><div class="dw-kicker">奖项 · ' + esc(a.cat) + '</div><div class="dw-title">' + esc(a.t) + '</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<div class="field"><label>奖项名称</label><input class="inp" data-af="t" value="' + esc(a.t) + '"></div>' +
      '<div class="frow"><div class="field"><label>类别</label><select class="sel" data-af="cat">' + cats + '</select></div>' +
      '<div class="field"><label>场次</label><select class="sel" data-af="venue"><option value="main"' + (a.venue === 'main' ? ' selected' : '') + '>主会场</option><option value="night"' + (a.venue === 'night' ? ' selected' : '') + '>晚宴场</option></select></div></div>' +
      '<div class="frow"><div class="field"><label>名额</label><input class="inp" data-af="slots" value="' + esc(a.slots || '') + '" placeholder="如 3 人 / 5 学科"></div>' +
      '<div class="field"><label>' + (lk ? '流程时长（分钟）· 与流程联动' : '计划时长（分钟）· 仅参考') + '</label><input class="inp" type="number" min="0" max="300" data-af="dur" value="' + (+a.dur || 0) + '"></div></div>' +
      '<div class="hint' + (lk ? '' : '') + '" style="margin:-8px 0 15px">' + linkTxt + '</div>' +
      '<div class="field"><label>颁奖嘉宾</label><input class="inp" data-af="guests" value="' + esc(a.guests || '') + '" placeholder="多名用顿号分隔"></div>' +
      '<div class="field"><label>定稿状态</label>' + statusCtl('award-st', a.st, AW_ST, ['todo', 'doing', 'done', 'risk'], a.id) + '</div>' +
      '<div class="field"><label>颁发方式 / 备注</label><textarea class="txa" data-af="note">' + esc(a.note || '') + '</textarea></div>' +
      '</div>' +
      '<div class="dw-foot"><button class="btn btn-danger btn-sm" data-act="award-del" data-id="' + a.id + '" type="button">删除奖项</button>' +
      '<button class="btn btn-sm" data-act="close-drawer" type="button">完成</button></div>';
  }

  function drawerTask(id) {
    var e = ed(); var t = findTask(e, id); if (!t) return '';
    var gs = TASK_GROUPS.map(function (g) { return '<option' + (g === t.g ? ' selected' : '') + '>' + g + '</option>'; }).join('');
    var d = hasDate(e) ? offDate(e.date, t.off) : null;
    var ph0 = taskPhase(t);
    return '<div class="dw-head"><div><div class="dw-kicker" id="dwTaskKick">筹备 · ' + PH_NAME[ph0] + ' · ' + esc(t.g) + '</div><div class="dw-title">' + esc(t.t) + '</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<div class="field"><label>事项</label><input class="inp" data-tf="t" value="' + esc(t.t) + '"></div>' +
      '<div class="frow"><div class="field"><label>分组</label><select class="sel" data-tf="g">' + gs + '</select></div>' +
      '<div class="field"><label>负责人</label><input class="inp" data-tf="owner" value="' + esc(t.owner || '') + '"></div></div>' +
      '<div class="field"><label>截止日 · 相对盛典日 T-0 的天数（≤ -2 归会前准备 / -1~0 归会中 / ≥ 1 归会后）</label><input class="inp" type="number" data-tf="off" value="' + (+t.off || 0) + '"></div>' +
      '<div class="hint" id="dwTaskDate" style="margin:-8px 0 16px">' + (d ? '截止 ' + fmtYMD(d) + ' ' + weekName(d) + ' · ' + offTag(t.off) + '　·　归入「' + PH_NAME[ph0] + '」' : '截止日待定档期后自动生成　·　归入「' + PH_NAME[ph0] + '」') + '</div>' +
      '<div class="field"><label>状态</label>' + statusCtl('task-st', t.st, TASK_ST, ['todo', 'doing', 'done', 'blocked'], t.id) + '</div>' +
      '</div>' +
      '<div class="dw-foot"><button class="btn btn-danger btn-sm" data-act="task-del" data-id="' + t.id + '" type="button">删除事项</button>' +
      '<button class="btn btn-sm" data-act="close-drawer" type="button">完成</button></div>';
  }

  function drawerEdition() {
    var e = ed();
    return '<div class="dw-head"><div><div class="dw-kicker">届次设置</div><div class="dw-title">' + esc(e.name) + '</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<div class="field"><label>届次全称</label><input class="inp" data-ef="name" value="' + esc(e.name) + '"></div>' +
      '<div class="frow"><div class="field"><label>侧栏简称</label><input class="inp" data-ef="short" value="' + esc(e.short || '') + '"></div>' +
      '<div class="field"><label>干支标签</label><input class="inp" data-ef="label" value="' + esc(e.label || '') + '" placeholder="如 丁未 · 羊年"></div></div>' +
      '<div class="frow"><div class="field"><label>盛典日期</label><input class="inp" type="date" data-ef="date" value="' + esc(e.date) + '"></div>' +
      '<div class="field"><label>场地（未设主场时的备用显示）</label><input class="inp" data-ef="venue" value="' + esc(e.venue || '') + '"></div></div>' +
      '<div class="hint" style="margin:-6px 0 16px">修改日期后，筹备清单截止日、倒排里程碑、倒计时全部按新日期重算。</div>' +
      '<div class="field"><label>归档状态</label><div class="seg-ctl"><button data-act="ed-archived" data-v="0" class="' + (!e.archived ? 'on' : '') + '" type="button">筹备中</button><button data-act="ed-archived" data-v="1" class="' + (e.archived ? 'on' : '') + '" type="button">已归档</button></div></div>' +
      '</div>' +
      '<div class="dw-foot"><button class="btn btn-danger btn-sm" data-act="del-edition" type="button">删除本届</button>' +
      '<button class="btn btn-sm btn-primary" data-act="close-drawer" type="button">完成</button></div>';
  }

  function drawerVenue(id) {
    var e = ed(); var v = findVenue(e, id); if (!v) return '';
    var kinds = VEN_KINDS.map(function (k) { return '<option' + (k === v.kind ? ' selected' : '') + '>' + k + '</option>'; }).join('');
    return '<div class="dw-head"><div><div class="dw-kicker">场地 · ' + esc(v.kind) + '</div><div class="dw-title" id="dwVTitle">' + esc(v.name) + '</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<div class="field"><label>场地名称</label><input class="inp" data-vf="name" value="' + esc(v.name) + '" placeholder="如 ×× 国际酒店 · 三楼宴会厅"></div>' +
      '<div class="frow"><div class="field"><label>用途</label><select class="sel" data-vf="kind">' + kinds + '</select></div>' +
      '<div class="field"><label>容纳人数</label><input class="inp" data-vf="cap" value="' + esc(v.cap) + '" placeholder="如 500 人"></div></div>' +
      '<div class="field"><label>地址</label><input class="inp" data-vf="addr" value="' + esc(v.addr) + '" placeholder="酒店名称 / 详细地址"></div>' +
      '<div class="field"><label>会场布局 · 上午场 / 下午场（布局、座位桌数、所在厅区）</label><div class="sess-edit">' + sessBox(v, 'am', '上午场') + sessBox(v, 'pm', '下午场') + '</div></div>' +
      '<div class="frow"><div class="field"><label>对接人</label><input class="inp" data-vf="contact" value="' + esc(v.contact) + '" placeholder="酒店销售 / 会务对接"></div>' +
      '<div class="field"><label>电话</label><input class="inp" data-vf="phone" value="' + esc(v.phone) + '"></div></div>' +
      '<div class="field"><label>费用 / 报价</label><input class="inp" data-vf="cost" value="' + esc(v.cost) + '" placeholder="如 8.6 万（含场布 / 餐标）"></div>' +
      '<div class="field"><label>考察 / 预订状态</label>' + statusCtl('venue-st', v.st, VEN_ST, ['todo', 'hold', 'done', 'risk'], v.id) + '</div>' +
      '<div class="field"><label>备注（层高、柱距、停车、交通、进场时间…）</label><textarea class="txa" data-vf="note">' + esc(v.note) + '</textarea></div>' +
      '</div>' +
      '<div class="dw-foot"><button class="btn btn-danger btn-sm" data-act="venue-del" data-id="' + v.id + '" type="button">删除场地</button>' +
      (v.main ? '<span class="dw-hint">★ 已是本届主场</span>' : '<button class="btn btn-sm btn-primary" data-act="venue-main" data-id="' + v.id + '" type="button">★ 设为主场</button>') + '</div>';
  }

  /* —— 定档抽屉：日期是第一件事 —— */
  function drawerTbd() {
    var e = ed();
    var cur = hasDate(e) ? e.date : '';
    var cands = comingSaturdays(4);
    var quick = cands.map(function (d) {
      var iso = fmtISO(d), dn = daysFromNow(d);
      return '<button class="chip' + (cur === iso ? ' on' : '') + '" data-act="tbd-quick" data-date="' + iso + '" type="button">' + fmtMD(d) + ' ' + weekName(d) + '<b>' + dn + ' 天后</b></button>';
    }).join('');
    var curInfo = cur
      ? '当前档期　' + fmtYMD(dpart(cur)) + ' ' + weekName(dpart(cur)) + '　·　' + (daysFromNow(cur) >= 0 ? '距今 ' + daysFromNow(cur) + ' 天' : '已过 ' + (-daysFromNow(cur)) + ' 天')
      : '当前尚未定档';
    return '<div class="dw-head"><div><div class="dw-kicker">第一步 · 定档期</div><div class="dw-title">先把日子定下来</div></div>' +
      '<button class="btn btn-sm btn-ghost" data-act="close-drawer" type="button">✕</button></div>' +
      '<div class="dw-body">' +
      '<p class="hint" style="margin:0 0 4px">档期是整张台面的「零刻度」：' + e.tasks.length + ' 项筹备的截止日、' + e.milestones.length + ' 个倒排节点、' + e.stages.length + ' 个阶段的日期，都从这一天往前推。</p>' +
      '<div class="tbd-big"><div class="tbd-seal">盛 典 日</div>' +
      '<input class="inp" type="date" id="tbdDate" value="' + esc(cur) + '" aria-label="盛典日期"></div>' +
      '<div class="hint" style="text-align:center;margin:-10px 0 16px;font-family:var(--mono)" id="tbdInfo">' + curInfo + '</div>' +
      '<div class="field"><label>或者：最近四个周六（年会通常放周六）</label><div class="tbd-quick" style="justify-content:flex-start;margin-top:0">' + quick + '</div></div>' +
      '<div class="hint">定档后无需手工排期 —— 筹备截止、里程碑、三个阶段的日期与倒计时会同时就位；之后再改期，也是全盘自动重算。</div>' +
      '</div>' +
      '<div class="dw-foot"><span class="dw-hint">选定即生效，随时可改</span><button class="btn btn-primary" data-act="tbd-save" type="button">定档</button></div>';
  }

  function renderDrawer() {
    var box = $('drawer'), scrim = $('scrim'), d = ui.drawer;
    if (!d) { box.classList.remove('on'); scrim.classList.remove('on'); setTimeout(function () { if (!ui.drawer) box.innerHTML = ''; }, 340); return; }
    var html = d.kind === 'seg' ? drawerSeg(d.id) : d.kind === 'award' ? drawerAward(d.id) : d.kind === 'task' ? drawerTask(d.id) : d.kind === 'venue' ? drawerVenue(d.id) : d.kind === 'tbd' ? drawerTbd() : drawerEdition();
    if (!html) { ui.drawer = null; renderDrawer(); return; }
    box.innerHTML = html; box.classList.add('on'); scrim.classList.add('on');
    box.scrollTop = 0;
    var body = box.querySelector('.dw-body'); if (body) body.scrollTop = 0;
  }
  function openDrawer(d) { ui.drawer = d; renderDrawer(); }
  function closeDrawer() { ui.drawer = null; renderDrawer(); }

  /* ================= 渲染入口 ================= */
  function render() {
    syncAwards(ed());
    renderSide();
    var el = $('view'), v = ui.view;
    var html = v === 'dash' ? viewDash() : v === 'flow' ? viewFlow() : v === 'venue' ? viewVenue() : v === 'awards' ? viewAwards() : v === 'tasks' ? viewTasks() : v === 'crew' ? viewCrew() : v === 'ms' ? viewMs() : viewSync();
    el.innerHTML = '<div class="page">' + html + '</div>';
    if (v === 'sync' && cloudMode) cloudEnsureHist(false);
  }
  function renderView() { renderSide(); render(); }

  /* ================= 操作 ================= */
  function switchView(v) { ui.view = v; ui.edMenu = false; window.scrollTo({ top: 0, behavior: 'smooth' }); render(); }

  function addSeg(stageId) {
    var e = ed();
    var arr = e.segments[stageId];
    var sg = { id: uid('s'), t: '新环节', type: '筹备', dur: 5, owner: '', co: '', st: 'todo', note: '' };
    arr.push(sg); touch(); render();
    openDrawer({ kind: 'seg', id: sg.id });
    setTimeout(function () { var i = $('drawer').querySelector('[data-f="t"]'); if (i) { i.focus(); i.select(); } }, 360);
  }

  function reorder(list, id, dir) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) {
      var j = i + dir; if (j < 0 || j >= list.length) return false;
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp; return true;
    }
    return false;
  }
  function moveTo(list, dragId, targetId, after) {
    var di = -1, ti = -1;
    list.forEach(function (x, i) { if (x.id === dragId) di = i; if (x.id === targetId) ti = i; });
    if (di < 0 || ti < 0 || di === ti) return;
    var item = list.splice(di, 1)[0];
    ti = -1; list.forEach(function (x, i) { if (x.id === targetId) ti = i; });
    list.splice(after ? ti + 1 : ti, 0, item);
  }

  function cycleSeg(id) {
    var f = findSeg(ed(), id); if (!f) return;
    var order = ['todo', 'doing', 'done', 'risk'];
    f.seg.st = order[(order.indexOf(f.seg.st) + 1) % order.length];
    touch(); render();
    if (ui.drawer && ui.drawer.kind === 'seg' && ui.drawer.id === id) renderDrawer();
  }

  /* 定档 / 改期：一处改，全盘重算（筹备截止、里程碑、阶段日期、倒计时都跟着 e.date 走） */
  function applyDate(iso, close) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return;
    var e = ed();
    if (e.archived) { toast('本届已归档，请先在「届次设置」里切回「筹备中」再改期'); return; }
    e.date = iso; touch(); render();
    if (close) closeDrawer(); else if (ui.drawer && ui.drawer.kind === 'tbd') renderDrawer();
    var d = dpart(iso), n = daysFromNow(d);
    toast('已定档 ' + fmtYMD(d) + ' ' + weekName(d) + ' · ' + (n === 0 ? '就是今天' : n > 0 ? '还有 ' + n + ' 天' : '已过 ' + (-n) + ' 天'));
  }

  function newEdition() {
    var cur = ed();
    var y = (hasDate(cur) ? dpart(cur.date).getFullYear() : new Date().getFullYear()) + 1;
    var e = clone(cur);
    e.id = uid('ed'); e.date = '';
    e.name = (y - 1) + ' 财年 · 新届次年度盛典'; e.short = (y - 1) + ' 财年 · 新届'; e.label = '干支待定'; e.archived = false; e.venue = '待定';
    e.stages.forEach(function (s) { (e.segments[s.id] || []).forEach(function (sg) { sg.id = uid('s'); sg.st = 'todo'; sg.anchor = ''; }); });
    e.awards.forEach(function (a) { a.id = uid('a'); a.st = 'todo'; a.segId = null; });
    e.tasks.forEach(function (t) { t.id = uid('t'); t.st = 'todo'; });
    e.crew.forEach(function (g) { g.id = uid('c'); g.members.forEach(function (m) { m.id = uid('m'); }); });
    e.milestones.forEach(function (m) { m.id = uid('k'); m.st = 'todo'; });
    e.venues = (e.venues || []).map(function (v) { var c = clone(v); c.id = uid('v'); c.st = 'todo'; return c; });
    linkAwards(e);
    e.mig = { t26: 1, v: 1, aw: 1 };
    state.editions[e.id] = e; state.active = e.id; ui.edMenu = false; ui.view = 'dash'; ui.stage = e.stages[1] ? e.stages[1].id : e.stages[0].id;
    touch(); render(); openDrawer({ kind: 'tbd' }); toast('新届次已建好 · 先定档期，其余自动倒排');
  }

  /* ---------- 导出 / 导入 ---------- */
  function exportObj() { var o = clone(state); o.sync = clone(o.sync); o.sync.token = ''; return o; }
  function doExport() {
    var blob = new Blob([JSON.stringify(exportObj(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'nianhui-workbench-' + fmtISO(new Date()) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast('已导出快照（不含访问令牌）');
  }
  function doImport(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (!o || !o.editions || !o.active) throw new Error('bad');
        var token = state.sync.token;
        state = o; state.sync = state.sync || {}; state.sync.token = token;
        save(); if (!state.editions[state.active]) state.active = Object.keys(state.editions)[0];
        ui.view = 'dash'; render(); toast('已导入快照');
      } catch (err) { toast('导入失败：文件不是有效的工作台快照'); }
    };
    r.readAsText(file);
  }

  /* ---------- GitHub 同步 ---------- */
  function b64enc(str) { return btoa(unescape(encodeURIComponent(str))); }
  function b64dec(b64) { return decodeURIComponent(Array.prototype.map.call(atob(String(b64).replace(/\s/g, '')), function (c) { return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2); }).join('')); }
  function ghCfg() { return state.sync; }
  function ghHeaders() { var c = ghCfg(); return { 'Authorization': 'Bearer ' + c.token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }; }
  function ghContentUrl() { var c = ghCfg(); return 'https://api.github.com/repos/' + encodeURIComponent(c.owner) + '/' + encodeURIComponent(c.repo) + '/contents/' + String(c.path || 'data/gala.json').split('/').map(encodeURIComponent).join('/'); }
  function ghCheck() {
    var c = ghCfg();
    if (!c.owner || !c.repo || !c.token) { toast('请先填写仓库所有者、仓库名与访问令牌'); return false; }
    return true;
  }
  function syncStatusUI(ok, msg) {
    state.sync.ok = ok === false ? false : true;
    save();
    var row = $('syStatus'); if (row) {
      row.innerHTML = '<span class="dot ' + (ok === false ? 'bad' : '') + '"></span>' + esc(msg || ('已连接 · ' + state.sync.owner + '/' + state.sync.repo)) + (state.sync.last ? ' · 上次同步 ' + new Date(state.sync.last).toLocaleString('zh-CN') : '');
    }
  }

  function ghPull(silent) {
    if (!ghCheck()) return;
    var c = ghCfg();
    syncStatusUI(true, '正在拉取…');
    fetch(ghContentUrl() + '?ref=' + encodeURIComponent(c.branch || 'main') + '&t=' + Date.now(), { headers: ghHeaders(), cache: 'no-store' })
      .then(function (r) { if (r.status === 404) { syncStatusUI(false, '远端暂无数据文件，可直接推送'); if (!silent) toast('远端暂无数据文件，可直接「推送到远端」'); return null; } if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        if (!j) return;
        var o = JSON.parse(b64dec(j.content));
        if (!o || !o.editions || !o.active) throw new Error('数据格式不符');
        var token = state.sync.token, auto = state.sync.auto, owner = state.sync.owner, repo = state.sync.repo, branch = state.sync.branch, path = state.sync.path;
        state = o;
        state.sync = { owner: owner, repo: repo, branch: branch, path: path, token: token, auto: auto, sha: j.sha, last: Date.now(), ok: true };
        save(); render(); renderDrawer();
        if (!silent) toast('已拉取远端最新进度');
      })
      .catch(function (err) { state.sync.ok = false; save(); syncStatusUI(false, '拉取失败：' + err.message + '（请检查仓库 / 分支 / 令牌权限）'); if (!silent) toast('拉取失败：' + err.message); });
  }

  var pushing = false;
  function ghPush(silent) {
    if (!ghCheck()) { return; }
    if (pushing) return;
    var c = ghCfg();
    pushing = true;
    syncStatusUI(true, '正在推送…');
    fetch(ghContentUrl() + '?ref=' + encodeURIComponent(c.branch || 'main') + '&t=' + Date.now(), { headers: ghHeaders(), cache: 'no-store' })
      .then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var remoteSha = j ? j.sha : null;
        if (j && c.sha && remoteSha !== c.sha) {
          pushing = false;
          throw new Error('CONFLICT');
        }
        var body = { message: 'update gala workbench ' + new Date().toISOString(), content: b64enc(JSON.stringify(exportObj())), branch: c.branch || 'main' };
        if (remoteSha) body.sha = remoteSha;
        return fetch(ghContentUrl(), { method: 'PUT', headers: ghHeaders(), body: JSON.stringify(body) }).then(function (r2) {
          if (!r2.ok) return r2.text().then(function (t) { throw new Error('HTTP ' + r2.status); });
          return r2.json();
        });
      })
      .then(function (res) {
        if (!res) return;
        pushing = false;
        state.sync.sha = res.content.sha; state.sync.last = Date.now(); state.sync.ok = true;
        save(); syncStatusUI(true, '已连接 · ' + state.sync.owner + '/' + state.sync.repo);
        if (!silent) toast('已推送到远端，同事拉取即可看到');
      })
      .catch(function (err) {
        pushing = false;
        if (err.message === 'CONFLICT') { toast('远端已有同事的更新，请先「拉取远端」再修改'); syncStatusUI(true, '远端有更新 · 请先拉取'); return; }
        state.sync.ok = false; save();
        syncStatusUI(false, '推送失败：' + err.message);
        toast('推送失败：' + err.message);
      });
  }

  /* ================= 搜索面板 ================= */
  function buildIndex() {
    var e = ed(), out = [];
    NAV.forEach(function (n) { out.push({ kind: '页面', title: n.t, sub: '跳转模块', go: function () { switchView(n.v); } }); });
    e.stages.forEach(function (st) {
      (e.segments[st.id] || []).forEach(function (sg) {
        out.push({ kind: '环节', title: sg.t, sub: st.name + ' · ' + (sg.owner || '待定'), go: function () { ui.view = 'flow'; ui.stage = st.id; render(); flashSeg(sg.id); } });
      });
    });
    e.awards.forEach(function (a) { out.push({ kind: '奖项', title: a.t, sub: (a.cat === '抽奖' ? '抽奖' : (a.venue === 'main' ? '主会场' : '晚宴场')) + ' · ' + a.cat, go: function () { ui.view = 'awards'; render(); openDrawer({ kind: 'award', id: a.id }); } }); });
    e.tasks.forEach(function (t) { out.push({ kind: '筹备', title: t.t, sub: t.g + ' · ' + t.owner, go: function () { ui.view = 'tasks'; render(); openDrawer({ kind: 'task', id: t.id }); } }); });
    e.crew.forEach(function (g) { g.members.forEach(function (m) { out.push({ kind: '人员', title: m.name, sub: g.g + ' · ' + m.role, go: function () { switchView('crew'); } }); }); });
    e.milestones.forEach(function (m) { out.push({ kind: '节点', title: m.t, sub: offTag(m.off) + ' · ' + (m.owner || '待定'), go: function () { switchView('ms'); } }); });
    (e.venues || []).forEach(function (v) { out.push({ kind: '场地', title: v.name, sub: v.kind + ' · ' + VEN_ST[v.st] + (v.main ? ' · 主场' : ''), go: function () { ui.view = 'venue'; render(); openDrawer({ kind: 'venue', id: v.id }); } }); });
    return out;
  }
  function flashSeg(id) {
    setTimeout(function () {
      var el = document.querySelector('.seg[data-id="' + id + '"]');
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.classList.add('flash');
      setTimeout(function () { el.classList.remove('flash'); }, 1500);
    }, 60);
  }
  function openPalette() {
    ui.palOpen = true; ui.palSel = 0; ui.palItems = buildIndex();
    $('palette').classList.add('on'); $('palInput').value = ''; renderPal();
    setTimeout(function () { $('palInput').focus(); }, 30);
  }
  function closePalette() { ui.palOpen = false; $('palette').classList.remove('on'); }
  function renderPal() {
    var q = $('palInput').value.trim().toLowerCase();
    var items = ui.palItems.filter(function (it) { return !q || (it.title + ' ' + it.sub + ' ' + it.kind).toLowerCase().indexOf(q) >= 0; }).slice(0, 40);
    if (ui.palSel >= items.length) ui.palSel = 0;
    $('palRes').innerHTML = items.length ? items.map(function (it, i) {
      return '<div class="pal-item' + (i === ui.palSel ? ' sel' : '') + '" data-pal="' + ui.palItems.indexOf(it) + '"><span class="pal-type">' + it.kind + '</span><span>' + esc(it.title) + '</span><span class="pal-sub">' + esc(it.sub) + '</span></div>';
    }).join('') : '<div class="pal-empty">没有找到匹配的环节、奖项、事项或人员</div>';
    ui.palShown = items;
  }
  function runPal(idx) {
    var it = ui.palItems[idx]; if (!it) return;
    closePalette(); it.go();
  }

  /* ================= 事件委托 ================= */
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (target.closest('input,textarea,select')) return;
    var a = target.closest('[data-act]');
    if (!a) {
      if (ui.edMenu && !target.closest('.ed-wrap')) { ui.edMenu = false; renderSide(); }
      if (ui.palOpen && !target.closest('.pal')) closePalette();
      return;
    }
    var act = a.getAttribute('data-act');
    var id = a.getAttribute('data-id');

    if (act !== 'edition-toggle' && ui.edMenu && !target.closest('.ed-wrap')) { ui.edMenu = false; renderSide(); }

    switch (act) {
      case 'nav': switchView(a.getAttribute('data-view')); break;
      case 'edition-toggle': ui.edMenu = !ui.edMenu; renderSide(); break;
      case 'switch-ed': state.active = a.getAttribute('data-id'); ui.edMenu = false; ui.view = 'dash'; ui.awardFilter = 'all'; ui.taskFilter = 'all'; ui.taskPhase = 'all'; save(); render(); toast('已切换届次'); break;
      case 'new-ed': newEdition(); break;
      case 'goto-stage': ui.stage = a.getAttribute('data-stage'); switchView('flow'); break;
      case 'goto-seg': ui.stage = a.getAttribute('data-stage'); ui.view = 'flow'; render(); if (id) flashSeg(id); break;
      case 'goto-task': ui.view = 'tasks'; render(); openDrawer({ kind: 'task', id: id }); break;
      case 'goto-ms': switchView('ms'); break;
      /* —— 场地 —— */
      case 'add-venue': {
        var eva = ed();
        var nv = venueRec({ name: '新场地', kind: '主会场', st: 'todo', main: !mainVenue(eva) });
        eva.venues.push(nv); touch(); render(); openDrawer({ kind: 'venue', id: nv.id });
        setTimeout(function () { var i = $('drawer').querySelector('[data-vf="name"]'); if (i) { i.focus(); i.select(); } }, 360);
        break;
      }
      case 'open-venue': openDrawer({ kind: 'venue', id: id }); break;
      case 'venue-st': { var vv = findVenue(ed(), id); if (vv) { vv.st = a.getAttribute('data-v'); touch(); render(); renderDrawer(); } break; }
      case 'venue-main': {
        var evm = ed(); var vm = findVenue(evm, id); if (!vm) break;
        evm.venues.forEach(function (x) { x.main = (x.id === id); }); touch(); render();
        if (ui.drawer && ui.drawer.kind === 'venue') renderDrawer();
        toast('已设为主场 · ' + vm.name + '，首页以它为准');
        break;
      }
      case 'venue-del': {
        var evd = ed(); var vd = findVenue(evd, id); if (!vd) break;
        if (!window.confirm('删除场地「' + vd.name + '」？')) break;
        if (vd.main) {
          var rest = evd.venues.filter(function (x) { return x.id !== id; });
          if (rest.length && !rest.some(function (x) { return x.main; })) rest[0].main = true;
        }
        evd.venues = evd.venues.filter(function (x) { return x.id !== id; });
        touch(); closeDrawer(); render(); toast('已删除场地');
        break;
      }
      /* —— 定档 —— */
      case 'open-tbd': openDrawer({ kind: 'tbd' }); break;
      case 'tbd-quick': applyDate(a.getAttribute('data-date'), true); break;
      case 'tbd-save': {
        var el0 = $('tbdDate'); var v0 = el0 ? el0.value : '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v0)) { toast('请先选择日期'); break; }
        applyDate(v0, true);
        break;
      }
      /* —— 一键完成 —— */
      case 'task-quick': {
        var eq = ed(), tq = findTask(eq, id); if (!tq) break;
        tq.st = 'done'; touch(); render();
        if (ui.drawer && ui.drawer.kind === 'task' && ui.drawer.id === id) renderDrawer();
        var left0 = eq.tasks.filter(function (x) { return x.st !== 'done'; }).length;
        toast('已完成 · 还剩 ' + left0 + ' 项待办');
        break;
      }
      case 'seg-done': {
        var sq = findSeg(ed(), id); if (!sq) break;
        sq.seg.st = 'done'; touch(); render();
        if (ui.drawer && ui.drawer.kind === 'seg' && ui.drawer.id === id) renderDrawer();
        toast('已完成「' + sq.seg.t + '」');
        break;
      }
      case 'ms-done': {
        var mq = findMs(ed(), id); if (!mq) break;
        mq.st = 'done'; touch(); render(); toast('节点已完成「' + mq.t + '」');
        break;
      }
      case 'stage': ui.stage = a.getAttribute('data-stage'); render(); break;
      case 'open-seg': openDrawer({ kind: 'seg', id: id }); break;
      case 'seg-st-cycle': e.stopPropagation(); cycleSeg(id); break;
      case 'seg-up': {
        var e1 = ed(); var f1 = findSeg(e1, id); if (f1) {
          if (reorder(e1.segments[f1.stage.id], id, -1)) { touch(); render(); if (ui.drawer) renderDrawer(); }
          else toast('已在首位');
        } break;
      }
      case 'seg-down': {
        var e2 = ed(); var f2 = findSeg(e2, id); if (f2) {
          if (reorder(e2.segments[f2.stage.id], id, 1)) { touch(); render(); if (ui.drawer) renderDrawer(); }
          else toast('已在末位');
        } break;
      }
      case 'seg-dup': {
        var e3 = ed(); var f3 = findSeg(e3, id); if (f3) {
          var cp = clone(f3.seg); cp.id = uid('s'); cp.t = cp.t + '（副本）'; cp.anchor = ''; cp.st = 'todo';
          e3.segments[f3.stage.id].splice(f3.i + 1, 0, cp); touch(); render(); toast('已复制环节');
        } break;
      }
      case 'seg-del': {
        var e4 = ed(); var f4 = findSeg(e4, id); if (f4) {
          if (!window.confirm('删除环节「' + f4.seg.t + '」？后续环节会自动前移。')) break;
          e4.segments[f4.stage.id].splice(f4.i, 1); touch(); if (ui.drawer) closeDrawer(); render(); toast('已删除');
        } break;
      }
      case 'seg-st': {
        var f5 = findSeg(ed(), id); if (f5 && ui.drawer) { f5.seg.st = a.getAttribute('data-v'); touch(); render(); renderDrawer(); }
        break;
      }
      case 'dur-step': {
        var fds = findSeg(ed(), id); if (!fds) break;
        var dd = parseInt(a.getAttribute('data-d'), 10) || 5;
        if (e.shiftKey) dd = dd > 0 ? 1 : -1;
        fds.seg.dur = Math.max(0, Math.min(600, (+fds.seg.dur || 0) + dd));
        touch(); render();
        if (ui.drawer && ui.drawer.kind === 'seg' && ui.drawer.id === id) renderDrawer();
        break;
      }
      case 'dur-preset': {
        var fdp = findSeg(ed(), id); if (!fdp) break;
        fdp.seg.dur = Math.max(0, Math.min(600, parseInt(a.getAttribute('data-v'), 10) || 0));
        touch(); render();
        if (ui.drawer && ui.drawer.kind === 'seg' && ui.drawer.id === id) renderDrawer();
        break;
      }
      case 'task-phase': ui.taskPhase = a.getAttribute('data-f'); render(); break;
      case 'add-seg': addSeg(ui.stage); break;
      case 'award-filter': ui.awardFilter = a.getAttribute('data-f'); render(); break;
      case 'open-award': openDrawer({ kind: 'award', id: id }); break;
      case 'award-st': { var aw = findAward(ed(), id); if (aw) { aw.st = a.getAttribute('data-v'); touch(); render(); renderDrawer(); } break; }
      case 'award-del': {
        var e6 = ed(); if (!window.confirm('删除该奖项？')) break;
        e6.awards = e6.awards.filter(function (x) { return x.id !== id; }); touch(); closeDrawer(); render(); toast('已删除奖项'); break;
      }
      case 'task-filter': ui.taskFilter = a.getAttribute('data-f'); render(); break;
      case 'open-task': openDrawer({ kind: 'task', id: id }); break;
      case 'task-st': { var tk = findTask(ed(), id); if (tk) { tk.st = a.getAttribute('data-v'); touch(); render(); renderDrawer(); } break; }
      case 'task-del': {
        var e7 = ed(); if (!window.confirm('删除该筹备事项？')) break;
        e7.tasks = e7.tasks.filter(function (x) { return x.id !== id; }); touch(); closeDrawer(); render(); toast('已删除事项'); break;
      }
      case 'add-task': {
        var t = { id: uid('t'), t: '新筹备事项', g: ui.taskFilter !== 'all' ? ui.taskFilter : '内容', owner: '', off: -7, st: 'todo' };
        ed().tasks.push(t);
        if (ui.taskPhase !== 'all' && taskPhase(t) !== ui.taskPhase) ui.taskPhase = 'all';
        touch(); render(); openDrawer({ kind: 'task', id: t.id });
        setTimeout(function () { var i = $('drawer').querySelector('[data-tf="t"]'); if (i) { i.focus(); i.select(); } }, 360);
        break;
      }
      case 'add-member': {
        var gid = a.getAttribute('data-gid'); var g = ed().crew.filter(function (x) { return x.id === gid; })[0];
        if (g) { g.members.push({ id: uid('m'), name: '新成员', role: '职责待定' }); touch(); render(); }
        break;
      }
      case 'del-member': {
        var gid2 = a.getAttribute('data-gid'), mid = a.getAttribute('data-mid');
        var g2 = ed().crew.filter(function (x) { return x.id === gid2; })[0];
        if (g2) { g2.members = g2.members.filter(function (m) { return m.id !== mid; }); touch(); render(); }
        break;
      }
      case 'add-group': {
        ed().crew.push({ id: uid('c'), g: '新组别', duty: '职责说明', members: [] }); touch(); render(); break;
      }
      case 'ms-cycle': {
        var m = findMs(ed(), id); if (!m) break;
        var ord = ['todo', 'doing', 'done', 'risk']; m.st = ord[(ord.indexOf(m.st) + 1) % ord.length]; touch(); render(); break;
      }
      case 'ms-del': {
        var e8 = ed(); e8.milestones = e8.milestones.filter(function (x) { return x.id !== id; }); touch(); render(); break;
      }
      case 'add-ms': {
        ed().milestones.push({ id: uid('k'), off: 0, t: '新节点', owner: '', st: 'todo' }); touch(); render(); break;
      }
      case 'close-drawer': closeDrawer(); break;
      case 'print': window.print(); break;
      case 'export': doExport(); break;
      case 'import': { var f = $('importFile'); if (f) { f.value = ''; f.click(); } break; }
      case 'edit-edition': openDrawer({ kind: 'edition' }); break;
      case 'ed-archived': { var e9 = ed(); e9.archived = a.getAttribute('data-v') === '1'; touch(); render(); renderDrawer(); break; }
      case 'del-edition': {
        var ids = Object.keys(state.editions); if (ids.length <= 1) { toast('至少保留一个届次'); break; }
        if (!window.confirm('删除届次「' + ed().name + '」？该届数据将不可恢复。')) break;
        delete state.editions[state.active]; state.active = Object.keys(state.editions)[0]; touch(); closeDrawer(); ui.view = 'dash'; render(); toast('已删除届次'); break;
      }
      case 'reset-edition': {
        if (!window.confirm('将本届流程、奖项、清单、人员、里程碑全部还原为模板初始状态？当前修改会丢失。')) break;
        var cur = ed();
        var fresh = buildEdition(cur.id, { name: cur.name, short: cur.short, label: cur.label, date: cur.date, venue: cur.venue, archived: cur.archived, venues: cur.venues }, cur.archived);
        state.editions[cur.id] = fresh; touch(); render(); toast('已重置为模板'); break;
      }
      /* —— 云端协作 —— */
      case 'cl-who-save': {
        var wEl = document.querySelector('#view .who-in') || $('whoIn');
        var wV = wEl ? wEl.value.trim() : '';
        if (!wV) { toast('请先填一个名字'); break; }
        setWho(wV); toast('署名已保存：' + CL.who + '，同事会看到是你改的');
        if (ui.view === 'sync') render();
        break;
      }
      case 'cl-refresh': {
        var rv0 = CL.rev;
        cloudPull(true).then(function (ok) {
          if (!ok) { toast('云端连接失败：' + CL.err); return; }
          toast(CL.rev !== rv0 ? '已刷新到云端最新版本 v' + CL.rev : '已经是最新版本 v' + CL.rev);
        });
        break;
      }
      case 'cl-push': {
        if (!CL.on) { toast('云端未连接，稍后会自动重试'); break; }
        CL.dirty = true; cloudPush(false); toast('正在上传本机修改…');
        break;
      }
      case 'cl-restore': {
        var hid = a.getAttribute('data-id');
        if (!window.confirm('把云端数据恢复到所选的历史版本？\n会保存成一个新版本；当前版本仍留在历史里，可再找回。')) break;
        cloud.database.from('gala_history').select('id, rev, data, who, created_at').eq('id', (+hid) || hid).maybeSingle().then(function (res) {
          if (res.error || !res.data || !res.data.data) { toast('读取历史版本失败'); return; }
          var hd = res.data.data, hrev = res.data.rev;
          return cloud.database.rpc('gala_push', { p_data: hd, p_rev: CL.rev, p_who: (CL.who || '访客') }).then(function (r2) {
            if (r2.error) throw r2.error;
            if (r2.data && r2.data.ok) {
              applyPayload(hd);
              CL.rev = +r2.data.rev; CL.base = clone(hd); CL.lastAt = Date.now(); CL.lastBy = CL.who || '访客'; CL.byMe = true; CL.dirty = false; CL.on = true; CL.err = ''; CL.pendingRev = 0; CL.histAt = 0;
              updateCloudBar(); toast('已恢复到 v' + hrev + ' 的内容，并保存为 v' + CL.rev);
              cloudEnsureHist(true);
            } else { toast('云端刚有新改动，请先点「立即从云端刷新」再恢复'); }
          });
        }).catch(function (err) { toast('恢复失败：' + cloudErrMsg(err)); });
        break;
      }
      case 'sy-auto': { state.sync.auto = a.getAttribute('data-v') === '1'; save(); render(); break; }
      case 'gh-pull': ghPull(false); break;
      case 'gh-push': ghPush(false); break;
      default: break;
    }
  });

  /* 抽屉内文本输入 */
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    if (!ui.drawer) return;
    var e = ed();
    if (ui.drawer.kind === 'seg' && el.hasAttribute('data-f')) {
      var f = findSeg(e, ui.drawer.id); if (!f) return;
      var k = el.getAttribute('data-f'); var v = el.value;
      if (k === 'dur') { v = Math.max(0, Math.min(600, parseInt(v, 10) || 0)); }
      else if (k === 'anchor') {
        if (v.trim() === '') { v = ''; }
        else if (validTime(v)) { v = normTime(v); }
        else { return; }
      }
      f.seg[k] = v;
      if (k === 't') { var ttl = $('dwTitle'); if (ttl) ttl.textContent = v || '（未命名环节）'; }
      touch(); render();
      if (k === 'dur' || k === 'anchor') updateDrawerTime();
    } else if (ui.drawer.kind === 'award' && el.hasAttribute('data-af')) {
      var aw = findAward(e, ui.drawer.id); if (!aw) return;
      var k2 = el.getAttribute('data-af'); var v2 = el.value;
      if (k2 === 'dur') v2 = Math.max(0, Math.min(300, parseInt(v2, 10) || 0));
      aw[k2] = v2;
      if (k2 === 'dur' && aw.segId) { var lf = findSeg(e, aw.segId); if (lf) lf.seg.dur = aw.dur; }
      touch(); render();
    } else if (ui.drawer.kind === 'task' && el.hasAttribute('data-tf')) {
      var tk = findTask(e, ui.drawer.id); if (!tk) return;
      var k3 = el.getAttribute('data-tf'); var v3 = el.value;
      if (k3 === 'off') { v3 = parseInt(v3, 10); if (isNaN(v3)) return; v3 = Math.max(-365, Math.min(365, v3)); }
      tk[k3] = v3; touch(); render();
      if (k3 === 'off' || k3 === 'g') {
        var kEl = $('dwTaskKick'); if (kEl) kEl.textContent = '筹备 · ' + PH_NAME[taskPhase(tk)] + ' · ' + tk.g;
      }
      if (k3 === 'off') {
        var dEl = $('dwTaskDate');
        if (dEl) {
          var phTxt = '　·　归入「' + PH_NAME[taskPhase(tk)] + '」';
          dEl.textContent = hasDate(e) ? ('截止 ' + fmtYMD(offDate(e.date, v3)) + ' ' + weekName(offDate(e.date, v3)) + ' · ' + offTag(v3) + phTxt) : ('截止日待定档期后自动生成' + phTxt);
        }
      }
    } else if (ui.drawer.kind === 'venue' && el.hasAttribute('data-vf')) {
      var vn = findVenue(e, ui.drawer.id); if (!vn) return;
      var k5 = el.getAttribute('data-vf'); vn[k5] = el.value; touch(); render();
      if (k5 === 'name') { var vt = $('dwVTitle'); if (vt) vt.textContent = el.value || '（未命名场地）'; }
      if (k5 === 'kind') { var vk = $('drawer').querySelector('.dw-kicker'); if (vk) vk.textContent = '场地 · ' + el.value; }
    } else if (ui.drawer.kind === 'venue' && el.hasAttribute('data-vs')) {
      venueSessApply(el);
    } else if (ui.drawer.kind === 'edition' && el.hasAttribute('data-ef')) {
      var k4 = el.getAttribute('data-ef'); var v4 = el.value;
      if (k4 === 'date') { if (v4 !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(v4)) return; }
      e[k4] = v4; touch(); render();
    }
  });

  /* 场地抽屉：上午场 / 下午场 布局字段（data-vs=am|pm, data-vsf=layout|seat|zone） */
  function venueSessApply(el) {
    var e = ed(); if (!ui.drawer || ui.drawer.kind !== 'venue') return;
    var vn = findVenue(e, ui.drawer.id); if (!vn) return;
    var k = el.getAttribute('data-vs'), f2 = el.getAttribute('data-vsf');
    if (!vn[k]) vn[k] = sessRec();
    if (vn[k][f2] === el.value) return;
    vn[k][f2] = el.value;
    if (f2 === 'layout') {
      var g = document.querySelector('#drawer [data-glyph="' + k + '"]');
      if (g) g.innerHTML = layoutGlyph(el.value);
    }
    touch(); render();
  }

  function updateDrawerTime() {
    var e = ed(); if (!ui.drawer || ui.drawer.kind !== 'seg') return;
    var f = findSeg(e, ui.drawer.id); if (!f) return;
    var sc = schedule(e, f.stage.id), row = null;
    sc.rows.forEach(function (r) { if (r.seg.id === f.seg.id) row = r; });
    var el = $('dwTime'); if (el && row) el.innerHTML = toHHMM(row.start) + ' – ' + toHHMM(row.end) + ' · 位于 ' + esc(f.stage.name) + ' 第 ' + row.idx + ' 位';
  }

  /* 流程页：起始 / 截止时间、时长输入 */
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    /* 定档抽屉的日期选择：选定即生效（不用再点按钮） */
    if (el.id === 'tbdDate') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) applyDate(el.value, false);
      return;
    }
    if (el.hasAttribute && el.hasAttribute('data-stage-field')) {
      var st = getStage(ed(), ui.stage), k = el.getAttribute('data-stage-field');
      if (!validTime(el.value)) { toast('请输入 HH:MM 格式的时间'); el.value = st[k]; return; }
      st[k] = normTime(el.value); touch(); render(); return;
    }
    if (el.hasAttribute && el.hasAttribute('data-dur')) {
      var id = el.getAttribute('data-dur'), f = findSeg(ed(), id);
      if (f) { f.seg.dur = Math.max(0, Math.min(600, parseInt(el.value, 10) || 0)); touch(); render(); if (ui.drawer) renderDrawer(); }
      return;
    }
    if (el.hasAttribute && el.hasAttribute('data-dur-set')) {
      var vSet = parseInt(el.value, 10);
      if (!vSet) return;
      var fSet = findSeg(ed(), el.getAttribute('data-dur-set'));
      if (fSet) { fSet.seg.dur = Math.max(0, Math.min(600, vSet)); touch(); render(); if (ui.drawer) renderDrawer(); }
      return;
    }
    /* 里程碑：手动改日期 → 换算成相对盛典日的 D-N */
    if (el.hasAttribute && el.hasAttribute('data-msd')) {
      var eMs = ed(), mM = findMs(eMs, el.getAttribute('data-msd'));
      if (!mM) return;
      if (!hasDate(eMs) || !/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { render(); return; }
      var baseD = dpart(eMs.date), newD = dpart(el.value);
      var offNew = Math.round((newD.getTime() - baseD.getTime()) / 86400000);
      mM.off = Math.max(-730, Math.min(365, offNew));
      touch(); render();
      toast('已改期至 ' + fmtYMD(newD) + ' ' + weekName(newD) + ' · ' + offTag(mM.off));
      return;
    }
    if (el.hasAttribute && el.hasAttribute('data-vs')) { venueSessApply(el); return; }
    if (el.hasAttribute && el.getAttribute('data-f') === 'anchor' && ui.drawer && ui.drawer.kind === 'seg') {
      var fa = findSeg(ed(), ui.drawer.id);
      if (fa) {
        var v = el.value.trim();
        if (v === '') { fa.seg.anchor = ''; }
        else if (validTime(v)) { fa.seg.anchor = normTime(v); el.value = fa.seg.anchor; }
        else { toast('锚点格式应为 HH:MM，已恢复原值'); el.value = fa.seg.anchor || ''; }
        touch(); render(); updateDrawerTime();
      }
      return;
    }
    if (el.hasAttribute && el.hasAttribute('data-crew')) {
      // handled by input handler
    }
    if (el.id === 'importFile' && el.files && el.files[0]) { doImport(el.files[0]); }
  });

  /* 人员 / 里程碑 行内编辑 */
  document.addEventListener('input', function (ev) {
    var el = ev.target; var e = ed();
    if (el.hasAttribute && el.hasAttribute('data-crew')) {
      var gid = el.getAttribute('data-gid'), mid = el.getAttribute('data-mid'), k = el.getAttribute('data-crew');
      var g = e.crew.filter(function (x) { return x.id === gid; })[0]; if (!g) return;
      if (k === 'g') g.g = el.value;
      else if (k === 'duty') g.duty = el.value;
      else {
        var m = g.members.filter(function (x) { return x.id === mid; })[0]; if (!m) return;
        if (k === 'mname') { m.name = el.value; var av = el.parentNode.querySelector('.avatar'); if (av) av.textContent = (el.value || '·').trim().charAt(0); }
        if (k === 'mrole') m.role = el.value;
      }
      save(); return;
    }
    if (el.hasAttribute && el.hasAttribute('data-ms')) {
      var m2 = findMs(e, el.getAttribute('data-id')); if (!m2) return;
      m2[el.getAttribute('data-ms')] = el.value; save(); return;
    }
    if (el.classList && (el.id === 'syOwner' || el.id === 'syRepo' || el.id === 'syBranch' || el.id === 'syPath' || el.id === 'syToken')) {
      state.sync.owner = $('syOwner').value.trim();
      state.sync.repo = $('syRepo').value.trim();
      state.sync.branch = $('syBranch').value.trim() || 'main';
      state.sync.path = $('syPath').value.trim() || 'data/gala.json';
      state.sync.token = $('syToken').value.trim();
      save(); return;
    }
  });

  /* ================= 拖拽 ================= */
  var dragState = null;
  document.addEventListener('dragstart', function (ev) {
    var seg = ev.target.closest ? ev.target.closest('.seg') : null;
    if (seg) {
      dragState = { kind: 'seg', id: seg.getAttribute('data-seg') };
      seg.classList.add('dragging');
      try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', dragState.id); } catch (err) { }
      return;
    }
    var card = ev.target.closest ? ev.target.closest('.kcard') : null;
    if (card) {
      dragState = { kind: 'task', id: card.getAttribute('data-task') };
      card.classList.add('dragging');
      try { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', dragState.id); } catch (err) { }
    }
  });
  document.addEventListener('dragover', function (ev) {
    if (!dragState) return;
    if (dragState.kind === 'seg') {
      var seg = ev.target.closest ? ev.target.closest('.seg') : null;
      if (!seg) return;
      ev.preventDefault();
      var prev = document.querySelector('.seg.over-top'), prev2 = document.querySelector('.seg.over-bot');
      if (prev) prev.classList.remove('over-top'); if (prev2) prev2.classList.remove('over-bot');
      if (seg.getAttribute('data-seg') === dragState.id) return;
      var r = seg.getBoundingClientRect();
      var after = (ev.clientY - r.top) > r.height / 2;
      seg.classList.add(after ? 'over-bot' : 'over-top');
    } else if (dragState.kind === 'task') {
      var col = ev.target.closest ? ev.target.closest('.kcol') : null;
      if (!col) return;
      ev.preventDefault();
      Array.prototype.forEach.call(document.querySelectorAll('.kcol.over'), function (c) { c.classList.remove('over'); });
      col.classList.add('over');
    }
  });
  document.addEventListener('drop', function (ev) {
    if (!dragState) return;
    var e = ed();
    if (dragState.kind === 'seg') {
      var seg = ev.target.closest ? ev.target.closest('.seg') : null;
      if (!seg) return;
      ev.preventDefault();
      var r = seg.getBoundingClientRect();
      var after = (ev.clientY - r.top) > r.height / 2;
      var list = e.segments[ui.stage];
      moveTo(list, dragState.id, seg.getAttribute('data-seg'), after);
      dragState = null; touch(); render();
    } else if (dragState.kind === 'task') {
      var col = ev.target.closest ? ev.target.closest('.kcol') : null;
      if (!col) return;
      ev.preventDefault();
      var t = findTask(e, dragState.id); if (t) { t.st = col.getAttribute('data-col'); dragState = null; touch(); render(); }
    }
  });
  document.addEventListener('dragend', function () {
    dragState = null;
    Array.prototype.forEach.call(document.querySelectorAll('.dragging'), function (x) { x.classList.remove('dragging'); });
    Array.prototype.forEach.call(document.querySelectorAll('.over-top,.over-bot,.kcol.over'), function (x) { x.classList.remove('over-top'); x.classList.remove('over-bot'); x.classList.remove('over'); });
  });

  /* ================= 键盘 ================= */
  document.addEventListener('keydown', function (ev) {
    var mod = ev.metaKey || ev.ctrlKey;
    var key = ev.key;
    if (mod && key.toLowerCase() === 'k') { ev.preventDefault(); if (ui.palOpen) closePalette(); else openPalette(); return; }
    if (key === 'Escape') {
      if (ui.palOpen) { closePalette(); return; }
      if (ui.drawer) { closeDrawer(); return; }
      if (ui.edMenu) { ui.edMenu = false; renderSide(); return; }
      return;
    }
    if (ui.palOpen) {
      var shown = ui.palShown || [];
      if (key === 'ArrowDown') { ev.preventDefault(); ui.palSel = Math.min(shown.length - 1, ui.palSel + 1); renderPal(); }
      else if (key === 'ArrowUp') { ev.preventDefault(); ui.palSel = Math.max(0, ui.palSel - 1); renderPal(); }
      else if (key === 'Enter') { ev.preventDefault(); var it = shown[ui.palSel]; if (it) runPal(ui.palItems.indexOf(it)); }
      return;
    }
    if (document.activeElement && /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (mod && key >= '1' && key <= '9') { var ni = +key - 1; if (ni < NAV.length) { ev.preventDefault(); switchView(NAV[ni].v); } return; }
    if ((key === 'n' || key === 'N') && !mod) { if (ui.view === 'flow') { ev.preventDefault(); addSeg(ui.stage); } }
  });

  document.addEventListener('click', function (ev) {
    var p = ev.target.closest ? ev.target.closest('[data-pal]') : null;
    if (p) { runPal(+p.getAttribute('data-pal')); }
  });
  var palInput = $('palInput');
  if (palInput) palInput.addEventListener('input', function () { ui.palSel = 0; renderPal(); });

  /* ================= 启动 ================= */
  function boot() {
    state = load();
    if (!state) { state = seed(); save(); }
    render();
    updateSyncDot();
    if (cloudMode) cloudBoot();
  }
  boot();

  /* 输入框失焦后：把排队中的云端更新补上；标签订阅/回到前台时立即检查一次 */
  document.addEventListener('focusout', function () {
    if (!cloudMode) return;
    setTimeout(function () {
      if (!isDrafting() && CL.pendingRev && CL.pendingRev !== CL.rev) {
        var before = CL.rev;
        cloudPull(true).then(function (ok) { if (ok && CL.rev !== before) toast('已同步 ' + (CL.lastBy || '同事') + ' 的最新修改'); });
      }
    }, 260);
  });
  document.addEventListener('visibilitychange', function () {
    if (!cloudMode || document.hidden) return;
    if (CL.dirty) cloudPush(true); else cloudPollMeta();
  });

  window.NH = {
    state: function () { return state; }, render: render, ed: ed,
    cloud: {
      on: function () { return cloudMode; },
      status: function () { return { rev: CL.rev, on: CL.on, ready: CL.ready, dirty: CL.dirty, pushing: CL.pushing, err: CL.err, who: CL.who, lastBy: CL.lastBy, byMe: CL.byMe, fails: CL.fails }; },
      pull: function () { return cloudPull(true); },
      flush: function () { CL.dirty = true; return cloudPush(true); }
    }
  };
})();
