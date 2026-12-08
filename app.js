/* ==========================================================================
   拾知 · 零外链 60fps 极致丝滑引擎 + 开场预加载幕布 + 后台视频预缓存
   ========================================================================== */

const SHIZHI_CONFIG = {
  promoVideo: {
    bvid: 'BV1iUCFzQEEe'
  },
  download: {
    url: '',
    fileName: 'Shizhi-Setup.exe',
    buttonText: '下载拾知桌面版（Windows）'
  }
};

const PRELOAD_IMAGES = [
  'assets/shizhi-logo.png',
  'assets/quiz_three_2x.webp',
  'assets/gate_2x.webp',
  'assets/reading-desk.webp',
  'assets/quiz_cockpit_2x.webp',
  'assets/today_2x.webp',
  'assets/stat_2x.webp',
  'assets/cet4_2x.webp',
  'assets/notes_2x.webp',
  'assets/cmd_2x.webp'
];

const DEMO_CASES = {
  blank: {
    sourceTag: '来自你的记忆库 · L-084 课堂听记',
    typeTag: '记忆库填空',
    question: '在 HTTP 状态码中，301 与 302 同样触发重定向，但搜索引擎与浏览器对两者的缓存策略本质差异在于：301 表示 [ ______ ]，而 302 表示临时迁移。',
    context: '提取自你 11 月 28 日的计算机网络听记卡片——你曾在这里把 301 与 307 的请求方法保持规则记混。',
    defaultInput: '永久重定向，浏览器会缓存新地址，下次可能直接跳过原链接',
    memoryHint: '记忆库关联记录：你在 11/28 错题 PRO-001 中，曾把 302 误认为「永久迁移并强行保持 POST 方法」。',
    aiSteps: [
      {
        label: 'AI 诊断 · 命中核心',
        text: '你抓住了最关键的两点：「永久重定向」和「浏览器会缓存目标地址」，比上次复习时清晰多了。'
      },
      {
        label: 'AI 伴学追问 · 补齐边界',
        text: '再多想一步：如果客户端发的是 POST 请求，遇到 302 时历史上浏览器常会把它改成 GET；那如果你希望「临时跳转且严格保留 POST 方法」，应该换成哪个状态码？',
        followup: true
      }
    ]
  },
  feynman: {
    sourceTag: '来自你的记忆库 · M-007 高数错题本',
    typeTag: '费曼概念简答',
    question: '用你自己的大白话解释：为什么一个函数在某点「可导」一定推出「连续」，但「连续」却不一定「可导」？举一个最直观的反例。',
    context: '拾知拒绝让你死背定理 ABCD。用费曼方式说清楚，AI 才会判定你真正内化了这条结论。',
    defaultInput: '可导说明在这一点切线唯一而且平滑过渡，所以不能断开；但像 y = |x| 在 0 点虽然连着，却有个尖角，左右斜率不一样，所以不可导。',
    memoryHint: '记忆库关联记录：你在 11/19 轮次卷中漏掉了「尖点/折点」几何直观，导致分段函数求导题失分。',
    aiSteps: [
      {
        label: 'AI 诊断 · 表达清晰',
        text: '你的几何直觉非常准确！用 y = |x| 在 x = 0 处的「尖角」说明左右导数不相等（-1 ≠ 1），一眼就能看穿为什么连续推不出可导。'
      },
      {
        label: 'AI 伴学追问 · 深化一条',
        text: '顺着你的思路再追一问：除了「尖角」之外，还有没有曲线很光滑但依然在该点不可导的情况？（提示：想想垂直切线，比如 y = x^(1/3) 在原点。）',
        followup: true
      }
    ]
  },
  essay: {
    sourceTag: '来自你的记忆库 · ES-006 四级写作病灶',
    typeTag: '四级写作病灶',
    question: '改写你上次作文里的中式表达病句："With the fast develop of AI, more and more students rely on it to finish homework."',
    context: '这道题不是模板题，而是直接从你上周四级作文批改中摘出来的真实高频病灶。',
    defaultInput: 'With the rapid development of AI, an increasing number of students rely on it to complete their assignments.',
    memoryHint: '记忆库关联记录：ES-006 词性误用（develop 动词当名词）+ 高频口语词 more and more 替换清单。',
    aiSteps: [
      {
        label: 'AI 诊断 · 病灶已清',
        text: '两处老毛病都修干净了：rapid development 修正了词性，an increasing number of 和 assignments 也把学术书面感拉了起来。'
      },
      {
        label: 'AI 伴学追问 · 冲刺高分句式',
        text: '如果要让阅卷老师一眼停顿，可以把 rely on 升级为 turn to / become increasingly reliant on，并补一个结果状语（例如 eroding their independent thinking）。吃透了就按 Z 斩掉这道病灶！',
        followup: true
      }
    ]
  }
};

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/* ==========================================================================
   1. 开场蓝图预加载幕布（预解码核心图片 + 字体就绪，不再与 video 抢带宽）
   ========================================================================== */
function runPreloader() {
  const preloader = document.getElementById('preloader');
  const bar = document.getElementById('preloaderBar');
  const pct = document.getElementById('preloaderPct');

  if (!preloader) return;
  document.body.classList.add('is-loading');

  let doneCount = 0;
  const totalTasks = PRELOAD_IMAGES.length + 1;
  let finished = false;

  function setProgress(ratio) {
    const val = Math.min(100, Math.round(ratio * 100));
    if (bar) bar.style.width = `${val}%`;
    if (pct) pct.textContent = `${val}%`;
  }

  function stepDone() {
    doneCount += 1;
    setProgress(doneCount / totalTasks);
    if (doneCount >= totalTasks) finish();
  }

  function finish() {
    if (finished) return;
    finished = true;
    setProgress(1);
    setTimeout(() => {
      preloader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      setTimeout(() => preloader.remove(), 750);
    }, 160);
  }

  PRELOAD_IMAGES.forEach((src) => {
    const img = new Image();
    img.src = src;
    if (img.decode) {
      img.decode().then(stepDone).catch(stepDone);
    } else {
      img.onload = stepDone;
      img.onerror = stepDone;
    }
  });

  const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontPromise, new Promise((r) => setTimeout(r, 1100))]).then(stepDone);

  setTimeout(finish, 2000);
}

/* ==========================================================================
   2. 零卡顿纯原生 60fps 显影与书摘逐字点亮（无滚轮劫持、无 Reflow）
   ========================================================================== */
function initLightweightMotion() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 准备书摘逐字点亮节点（按逗号优雅分行）
  const quotes = Array.from(document.querySelectorAll('[data-scrub-quote]'));
  quotes.forEach((el) => {
    const text = el.textContent.trim();
    el.textContent = '';
    const frag = document.createDocumentFragment();
    const chars = Array.from(text);
    const commaIdx = chars.indexOf('，');
    chars.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'q-char';
      span.textContent = ch;
      if (prefersReduced) span.classList.add('is-lit');
      frag.appendChild(span);
      if (idx === commaIdx && chars.length > 16) {
        frag.appendChild(document.createElement('br'));
      }
    });
    el.appendChild(frag);
  });

  if (prefersReduced) return;

  // 单个高性能 IntersectionObserver 驱动各幕标题、卡片组入场
  const revealTargets = document.querySelectorAll(
    '[data-subtitle-reveal], section:not(#hero) [data-subtitle-blur], [data-stagger-item], #fanDeck .fan-card'
  );
  revealTargets.forEach((el) => el.classList.add('reveal-ready'));

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = el.parentElement
          ? Array.from(el.parentElement.children).filter((n) => n.classList.contains('reveal-ready'))
          : [];
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = `${Math.min(idx * 65, 260)}ms`;
        el.classList.add('is-visible');
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );

  revealTargets.forEach((el) => io.observe(el));

  // 书摘大金句：进入视口时平滑阶梯逐字点亮（不占用滚动主线程）
  const quoteIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const chars = entry.target.querySelectorAll('.q-char');
        chars.forEach((c, idx) => {
          setTimeout(() => c.classList.add('is-lit'), idx * 36);
        });
        quoteIO.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.2 }
  );

  quotes.forEach((q) => quoteIO.observe(q));
}

/* ==========================================================================
   3. 导航当前章节高亮 & 移动端抽屉
   ========================================================================== */
function initNav() {
  const links = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const sections = links
    .map((a) => ({ a, el: document.getElementById(a.dataset.nav) }))
    .filter((item) => item.el);

  const navIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          links.forEach((a) => a.classList.toggle('is-current', a.dataset.nav === entry.target.id));
        }
      });
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sections.forEach(({ el }) => navIO.observe(el));

  const btn = document.getElementById('mobileMenuBtn');
  const drawer = document.getElementById('mobileDrawer');
  if (btn && drawer) {
    btn.addEventListener('click', () => {
      const open = drawer.hidden;
      drawer.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* ==========================================================================
   4. 影院宣传片播放（点击封面后按需拉起 B站播放器，极简纯净）
   ========================================================================== */
function initCinema() {
  const biliCover = document.getElementById('biliCover');
  const biliPlayBtn = document.getElementById('biliPlayBtn');
  const biliFrameWrap = document.getElementById('biliFrameWrap');
  const heroWatchBtn = document.getElementById('heroWatchBtn');

  const bvid = (SHIZHI_CONFIG.promoVideo.bvid || '').trim();
  if (!biliFrameWrap || !bvid) return;

  let mounted = false;

  function playPromo() {
    if (biliCover) biliCover.hidden = true;
    biliFrameWrap.hidden = false;
    if (mounted) return;
    mounted = true;
    const iframe = document.createElement('iframe');
    iframe.className = 'bili-iframe';
    iframe.src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&page=1&high_quality=1&danmaku=0&autoplay=1`;
    iframe.title = '拾知宣传片';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'no-referrer';
    biliFrameWrap.appendChild(iframe);
  }

  biliPlayBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    playPromo();
  });
  biliCover?.addEventListener('click', playPromo);

  heroWatchBtn?.addEventListener('click', () => {
    setTimeout(playPromo, 480);
  });
}

const COMPANION_STEPS = [
  {
    title: 'STEP 01 · 联动历史错因档案',
    messages: [
      {
        role: 'MEMORY LOG // 你的记忆库记录',
        type: 'user',
        text: '你刚刚在 HTTP 题中把 302 选成了「永久重定向并保留 POST」。系统立刻检索到你 11 月 28 日的旧记录 PRO-001，发现同一易混点已出现第 2 次。'
      },
      {
        role: 'AI COMPANION // 精准切入',
        type: 'ai',
        text: '我不从头背 HTTP 定义了——你已经清楚 301 和 302 都能跳转，真正反复卡壳的只有一点：「谁会被浏览器缓存」以及「POST 请求会不会被悄悄改成 GET」。'
      }
    ]
  },
  {
    title: 'STEP 02 · 苏格拉底式反问',
    messages: [
      {
        role: 'AI COMPANION // 引导追问',
        type: 'ai',
        text: '先别看答案：假设你刚给一个表单接口提交了 POST 请求，服务器返回 307 而不是 302——你觉得浏览器接下来发第二次请求时，还会自作主张把它改成 GET 吗？'
      },
      {
        role: 'YOUR THOUGHT // 你的思考',
        type: 'user',
        text: '307 就是专门为了修补 302 的历史遗留问题，所以必须严格保留原来的 POST 方法！'
      },
      {
        role: 'AI COMPANION // 确认内化',
        type: 'ai',
        text: '完全打通了！顺着这根线你就一辈子不会混：301/302 是老一代可能改方法，308/307 是新一代严格保方法。'
      }
    ]
  },
  {
    title: 'STEP 03 · 自动提炼新笔记回写记忆库',
    messages: [
      {
        role: 'NOTE SYNC // 已自动写入三栏笔记',
        type: 'note',
        text: '【一句话区分】301/308 永久（会缓存），302/307 临时；末尾是 7/8 的新一代状态码绝不改请求方法。'
      },
      {
        role: 'AI COMPANION // 下轮安排',
        type: 'ai',
        text: '这条新理解已经同步给所有同源错题副本。3 天后的每日门禁里，我会出一道反转场景填空题帮你验收。'
      }
    ]
  }
];

const SLASH_DECK = [
  {
    tag: '高数错题 · M-007',
    q: '为什么 y = |x| 在 x = 0 处连续却不可导？而 y = x^(1/3) 光滑无尖角为何同样不可导？',
    note: '你已经通过 AI 追问彻底讲清了「左右导数不等」与「垂直切线斜率无穷大」两种不可导几何本质。'
  },
  {
    tag: '四级写作病灶 · ES-006',
    q: '将口语化病句 "With the fast develop of AI, more and more students..." 升级为高分学术书面表达。',
    note: '已连续两次精准写出 rapid development 与 an increasing number of，并掌握拓展结果状语。'
  },
  {
    tag: '计算机网络 · PRO-001',
    q: '区分 HTTP 301 / 302 / 307 / 308 在缓存行为与 POST 请求方法保持上的本质差异。',
    note: '历史易混点已彻底理顺，新笔记已归档至你的个人记忆库。'
  }
];

/* ==========================================================================
   5. 自创多元题型交互工坊（仅专注多元题型与 AI 精批）
   ========================================================================== */
function initAiStudio() {
  const tabs = document.querySelectorAll('.mode-pill');
  const sourceTag = document.getElementById('demoSourceTag');
  const typeTag = document.getElementById('demoTypeTag');
  const qEl = document.getElementById('demoQuestion');
  const ctxEl = document.getElementById('demoContext');
  const input = document.getElementById('demoAnswerInput');
  const hint = document.getElementById('aiMemoryHint');
  const feed = document.getElementById('aiThread');
  const status = document.getElementById('aiStatus');
  const askBtn = document.getElementById('askAiBtn');

  if (!qEl) return null;

  let current = 'blank';
  let timer = null;

  function stopStream() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function load(key) {
    stopStream();
    current = key;
    const item = DEMO_CASES[key];
    if (!item) return;

    tabs.forEach((t) => {
      const on = t.dataset.case === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
    });

    sourceTag.textContent = item.sourceTag;
    typeTag.textContent = item.typeTag;
    qEl.textContent = item.question;
    ctxEl.textContent = item.context;
    input.value = item.defaultInput;
    hint.textContent = item.memoryHint;
    status.textContent = '等待作答';
    feed.innerHTML = '<div class="ai-bubble"><span class="ai-bubble-label">READY // 等待你的思考</span><p style="margin:0">拾知不会在你刚看到题时就剧透答案。点击左侧「提交并查看 AI 精批」，体验 AI 如何结合历史错因给出针对性反馈。</p></div>';
  }

  function streamAi() {
    stopStream();
    const item = DEMO_CASES[current];
    if (!item) return;

    status.textContent = '正在结合记忆库分析…';
    feed.innerHTML = '';
    let i = 0;

    function nextBubble() {
      if (i >= item.aiSteps.length) {
        status.textContent = '精批完成';
        return;
      }
      const step = item.aiSteps[i];
      const box = document.createElement('div');
      box.className = step.followup ? 'ai-bubble ai-bubble-followup' : 'ai-bubble';
      const lab = document.createElement('span');
      lab.className = 'ai-bubble-label';
      lab.textContent = step.label;
      const p = document.createElement('p');
      p.style.margin = '0';
      box.appendChild(lab);
      box.appendChild(p);
      feed.appendChild(box);

      const chars = Array.from(step.text);
      let cur = 0;
      function tick() {
        cur += 2;
        p.textContent = chars.slice(0, cur).join('');
        if (cur < chars.length) timer = setTimeout(tick, 18);
        else {
          i += 1;
          timer = setTimeout(nextBubble, 220);
        }
      }
      tick();
    }
    timer = setTimeout(nextBubble, 160);
  }

  tabs.forEach((btn) => btn.addEventListener('click', () => load(btn.dataset.case)));
  askBtn?.addEventListener('click', streamAi);

  load('blank');
  return { load, streamAi };
}

/* ==========================================================================
   5.2 AI 伴学追问专属独立板块（三步闭环交互演示）
   ========================================================================== */
function initAiCompanion() {
  const stepBtns = document.querySelectorAll('[data-comp-step]');
  const titleEl = document.getElementById('compStageTitle');
  const bodyEl = document.getElementById('compChatBody');
  if (!stepBtns.length || !bodyEl) return;

  function renderStep(idx) {
    const data = COMPANION_STEPS[idx];
    if (!data) return;

    stepBtns.forEach((btn) => {
      const active = Number(btn.dataset.compStep) === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (titleEl) titleEl.textContent = data.title;
    bodyEl.innerHTML = '';

    data.messages.forEach((m) => {
      const box = document.createElement('div');
      box.className = `comp-bubble comp-bubble-${m.type}`;
      const role = document.createElement('span');
      role.className = 'comp-bubble-role';
      role.textContent = m.role;
      const p = document.createElement('p');
      p.style.margin = '0';
      p.textContent = m.text;
      box.appendChild(role);
      box.appendChild(p);
      bodyEl.appendChild(box);
    });
  }

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => renderStep(Number(btn.dataset.compStep)));
  });

  renderStep(0);
}

/* ==========================================================================
   5.4 Z 键一刀斩专属独立体验台（支持连续切题 + 键盘 Z 键斩题 + 撤销误斩）
   ========================================================================== */
function initSlashRitual() {
  const stage = document.getElementById('slashStage');
  const overlay = document.getElementById('slashedOverlay');
  const tagEl = document.getElementById('slashTag');
  const qEl = document.getElementById('slashQuestion');
  const noteEl = document.getElementById('slashNote');
  const countEl = document.getElementById('slashCountVal');
  const slashBtn = document.getElementById('slashBtn');
  const restoreBtn = document.getElementById('restoreSlashBtn');
  const nextBtn = document.getElementById('slashNextBtn');
  const anotherBtn = document.getElementById('slashAnotherBtn');

  if (!stage || !qEl) return;

  let idx = 0;
  let count = 0;

  function loadSlashCard(i) {
    idx = (i + SLASH_DECK.length) % SLASH_DECK.length;
    const item = SLASH_DECK[idx];
    stage.classList.remove('is-slashing', 'is-slashed');
    if (overlay) overlay.hidden = true;
    if (tagEl) tagEl.textContent = item.tag;
    qEl.textContent = item.q;
    if (noteEl) noteEl.textContent = item.note;
  }

  function slash() {
    if (stage.classList.contains('is-slashed')) return;
    stage.classList.add('is-slashing');
    setTimeout(() => {
      stage.classList.add('is-slashed');
      if (overlay) overlay.hidden = false;
      count += 1;
      if (countEl) countEl.textContent = String(count);
    }, 220);
    setTimeout(() => stage.classList.remove('is-slashing'), 480);
  }

  function restore() {
    stage.classList.remove('is-slashing', 'is-slashed');
    if (overlay) overlay.hidden = true;
  }

  slashBtn?.addEventListener('click', slash);
  restoreBtn?.addEventListener('click', restore);
  nextBtn?.addEventListener('click', () => loadSlashCard(idx + 1));
  anotherBtn?.addEventListener('click', () => loadSlashCard(idx + 1));

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'z' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const rect = stage.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > window.innerHeight * 0.1) {
      e.preventDefault();
      if (stage.classList.contains('is-slashed')) loadSlashCard(idx + 1);
      else slash();
    }
  });

  loadSlashCard(0);
}

/* ==========================================================================
   5.6 底部悬浮「智能返回刚才位置 + 5 功能一键快切胶囊 Dock」
   ========================================================================== */
function initQuickReturnDock() {
  const dock = document.getElementById('quickReturnDock');
  const backBtn = document.getElementById('dockBackBtn');
  const closeBtn = document.getElementById('dockCloseBtn');
  const dockPills = Array.from(document.querySelectorAll('[data-dock-target]'));
  const hub = document.getElementById('pillars-hub');
  if (!dock || !hub) return;

  let savedScrollY = null;
  let manuallyClosed = false;

  function highlightDock(targetId) {
    dockPills.forEach((b) => b.classList.toggle('is-active', b.dataset.dockTarget === targetId));
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 82;
    window.scrollTo({ top, behavior: 'smooth' });
    highlightDock(id);
  }

  // 点击 5 枚大图标：记住当前出发位置、丝滑跳转、立刻亮出底部智能返回与快切胶囊
  document.querySelectorAll('[data-pillar-target]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.dataset.pillarTarget;
      savedScrollY = window.scrollY;
      manuallyClosed = false;
      dock.hidden = false;
      scrollToSection(targetId);
    });
  });

  // 在底部胶囊里直接一键切换其余 4 个功能板块（不用先滑回去再点！）
  dockPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      scrollToSection(btn.dataset.dockTarget);
    });
  });

  // 一键回到刚才点击图标时的精确位置
  backBtn?.addEventListener('click', () => {
    const targetTop = savedScrollY !== null
      ? savedScrollY
      : hub.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
    dock.hidden = true;
    savedScrollY = null;
  });

  closeBtn?.addEventListener('click', () => {
    dock.hidden = true;
    manuallyClosed = true;
  });

  // 滚动时同步高亮当前板块；如果用户自己滚回了 5 图标总览区，自动优雅收起底部胶囊
  const trackedIds = ['memory', 'custom-types', 'ai-companion', 'slash-ritual', 'panorama'];
  const secIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          highlightDock(entry.target.id);
        }
      });
    },
    { rootMargin: '-30% 0px -55% 0px' }
  );
  trackedIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) secIO.observe(el);
  });

  const hubIO = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !dock.hidden && !manuallyClosed) {
        dock.hidden = true;
      }
    },
    { threshold: 0.45 }
  );
  hubIO.observe(hub);
}

/* ==========================================================================
   6. 高清实机大图灯箱 & 空壳下载按钮
   ========================================================================== */
function initLightbox() {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const title = document.getElementById('lightboxTitle');
  const closeBtn = document.getElementById('lightboxClose');
  const backdrop = document.getElementById('lightboxBackdrop');
  if (!lb || !img) return;

  function close() {
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((tile) => {
    tile.addEventListener('click', () => {
      img.src = tile.dataset.lightboxSrc;
      img.alt = tile.dataset.lightboxTitle || '';
      if (title) title.textContent = tile.dataset.lightboxTitle || '';
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    });
  });

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb.hidden) close();
  });
}

function initDownload() {
  const btn = document.getElementById('downloadMainBtn');
  const btnText = document.getElementById('downloadBtnText');
  const drawer = document.getElementById('downloadDrawer');
  if (!btn) return;

  if (btnText && SHIZHI_CONFIG.download.buttonText) {
    btnText.textContent = SHIZHI_CONFIG.download.buttonText;
  }

  btn.addEventListener('click', () => {
    const url = (SHIZHI_CONFIG.download.url || '').trim();
    if (url) {
      const a = document.createElement('a');
      a.href = url;
      if (SHIZHI_CONFIG.download.fileName) a.download = SHIZHI_CONFIG.download.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else if (drawer) {
      drawer.hidden = !drawer.hidden;
    }
  });
}

/* ==========================================================================
   1.5 第零幕：痛点五问丝滑循环播放（支持悬停暂停、点击切题、手动暂停）
   ========================================================================== */
function initPrologueLoop() {
  const stage = document.getElementById('prologue');
  const slides = Array.from(document.querySelectorAll('#prologueSlides .prologue-slide'));
  const bars = Array.from(document.querySelectorAll('#prologueBars .p-bar'));
  const pauseBtn = document.getElementById('prologuePauseBtn');
  const center = document.getElementById('prologueCenter');
  if (!stage || !slides.length) return;

  const DURATION = 3800;
  let current = 0;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hoverPaused = false;
  let timer = null;

  function renderSlide(nextIdx) {
    const prev = current;
    current = (nextIdx + slides.length) % slides.length;

    slides.forEach((el, idx) => {
      el.classList.remove('is-active', 'is-leaving');
      if (idx === current) {
        el.classList.add('is-active');
      } else if (idx === prev && prev !== current) {
        el.classList.add('is-leaving');
      }
    });

    bars.forEach((bar, idx) => {
      bar.classList.remove('is-active', 'is-done');
      bar.setAttribute('aria-selected', String(idx === current));
      const fill = bar.querySelector('i');
      if (fill) {
        // 重置进度条 CSS 动画
        fill.style.animation = 'none';
        void fill.offsetWidth;
        fill.style.animation = '';
      }
      if (idx < current) bar.classList.add('is-done');
      if (idx === current) bar.classList.add('is-active');
    });
  }

  function scheduleNext() {
    clearTimeout(timer);
    if (paused || hoverPaused) return;
    timer = setTimeout(() => {
      renderSlide(current + 1);
      scheduleNext();
    }, DURATION);
  }

  function syncPausedUI() {
    const isStopped = paused || hoverPaused;
    stage.classList.toggle('is-paused', isStopped);
    if (pauseBtn) {
      pauseBtn.textContent = paused ? '继续' : '暂停';
      pauseBtn.setAttribute('aria-pressed', String(paused));
    }
    if (isStopped) clearTimeout(timer);
    else scheduleNext();
  }

  bars.forEach((bar) => {
    bar.addEventListener('click', () => {
      renderSlide(Number(bar.dataset.bar));
      scheduleNext();
    });
  });

  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    syncPausedUI();
  });

  center?.addEventListener('mouseenter', () => {
    hoverPaused = true;
    syncPausedUI();
  });
  center?.addEventListener('mouseleave', () => {
    hoverPaused = false;
    syncPausedUI();
  });

  renderSlide(0);
  syncPausedUI();
}

window.addEventListener('DOMContentLoaded', () => {
  runPreloader();
  initPrologueLoop();
  initCinema();
  initNav();
  initAiStudio();
  initAiCompanion();
  initSlashRitual();
  initQuickReturnDock();
  initLightbox();
  initDownload();
  initLightweightMotion();
});
