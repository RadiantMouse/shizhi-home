/* ==========================================================================
   拾知 · 零外链 60fps 极致丝滑引擎 + 开场预加载幕布 + 后台视频预缓存
   ========================================================================== */

const SHIZHI_CONFIG = {
  promoVideo: {
    bvid: 'BV1iUCFzQEEe',
    src: 'assets/promo-bauhaus-60fps.mp4',
    poster: 'assets/quiz_cockpit_2x.webp'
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
   4. 影院双线路播放（默认 B站国内极速 CDN，支持一键切换备用 60fps 直连）
   ========================================================================== */
function initCinema() {
  const player = document.getElementById('cinemaPlayer');
  const video = document.getElementById('promoVideo');
  const fallback = document.getElementById('cinemaFallback');
  const buffering = document.getElementById('cinemaBuffering');
  const bigBtn = document.getElementById('cinemaPlayBig');
  const playBtn = document.getElementById('ctrlPlayPause');
  const muteBtn = document.getElementById('ctrlMute');
  const fsBtn = document.getElementById('ctrlFullscreen');
  const scrubber = document.getElementById('ctrlScrubber');
  const timeEl = document.getElementById('ctrlTime');
  const heroWatchBtn = document.getElementById('heroWatchBtn');

  const srcBiliBtn = document.getElementById('srcBiliBtn');
  const srcDirectBtn = document.getElementById('srcDirectBtn');
  const biliCover = document.getElementById('biliCover');
  const biliPlayBtn = document.getElementById('biliPlayBtn');
  const biliFrameWrap = document.getElementById('biliFrameWrap');
  const directWrap = document.getElementById('directWrap');
  const biliWatchLink = document.getElementById('biliWatchLink');

  if (!player) return;

  const bvid = (SHIZHI_CONFIG.promoVideo.bvid || '').trim();
  if (biliWatchLink && bvid) {
    biliWatchLink.href = `https://www.bilibili.com/video/${bvid}`;
  }

  let currentMode = bvid ? 'bilibili' : 'direct';
  let biliMounted = false;
  let directInitialized = false;

  function mountBilibili(autoplay) {
    if (!biliFrameWrap || !bvid) return;
    if (biliCover) biliCover.hidden = true;
    biliFrameWrap.hidden = false;
    if (!biliMounted) {
      biliMounted = true;
      const iframe = document.createElement('iframe');
      iframe.className = 'bili-iframe';
      iframe.src = `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(bvid)}&page=1&high_quality=1&danmaku=0&autoplay=${autoplay ? 1 : 0}`;
      iframe.title = '拾知宣传片 - 哔哩哔哩';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'no-referrer';
      biliFrameWrap.appendChild(iframe);
    }
  }

  function ensureDirectVideo() {
    if (!video || directInitialized) return;
    directInitialized = true;
    if (SHIZHI_CONFIG.promoVideo.poster) video.poster = SHIZHI_CONFIG.promoVideo.poster;
    if (SHIZHI_CONFIG.promoVideo.src) video.src = SHIZHI_CONFIG.promoVideo.src;
    else showFallback();
  }

  function setMode(mode) {
    currentMode = mode;
    player.dataset.source = mode;
    srcBiliBtn?.classList.toggle('is-active', mode === 'bilibili');
    srcBiliBtn?.setAttribute('aria-selected', String(mode === 'bilibili'));
    srcDirectBtn?.classList.toggle('is-active', mode === 'direct');
    srcDirectBtn?.setAttribute('aria-selected', String(mode === 'direct'));

    if (mode === 'bilibili') {
      if (video && !video.paused) video.pause();
      if (directWrap) directWrap.hidden = true;
      if (biliMounted) {
        if (biliCover) biliCover.hidden = true;
        if (biliFrameWrap) biliFrameWrap.hidden = false;
      } else {
        if (biliCover) biliCover.hidden = false;
        if (biliFrameWrap) biliFrameWrap.hidden = true;
      }
    } else {
      if (biliCover) biliCover.hidden = true;
      if (biliFrameWrap) {
        biliFrameWrap.hidden = true;
        biliFrameWrap.innerHTML = '';
        biliMounted = false;
      }
      if (directWrap) directWrap.hidden = false;
      ensureDirectVideo();
    }
  }

  srcBiliBtn?.addEventListener('click', () => setMode('bilibili'));
  srcDirectBtn?.addEventListener('click', () => setMode('direct'));
  biliPlayBtn?.addEventListener('click', () => mountBilibili(true));
  biliCover?.addEventListener('click', (e) => {
    if (e.target !== biliPlayBtn) mountBilibili(true);
  });

  function showFallback() {
    if (fallback) fallback.hidden = false;
    if (bigBtn) bigBtn.hidden = true;
    if (buffering) buffering.hidden = true;
    const ctrls = document.getElementById('cinemaControls');
    if (ctrls) ctrls.hidden = true;
  }

  if (video) {
    video.addEventListener('error', showFallback);
    video.addEventListener('waiting', () => {
      if (buffering && !video.paused) buffering.hidden = false;
    });
    video.addEventListener('playing', () => {
      if (buffering) buffering.hidden = true;
    });
    video.addEventListener('canplay', () => {
      if (buffering) buffering.hidden = true;
    });
    video.addEventListener('loadedmetadata', () => {
      if (timeEl) timeEl.textContent = `00:00 / ${formatTime(video.duration)}`;
    });
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      if (scrubber) scrubber.value = String(Math.round((video.currentTime / video.duration) * 1000));
      if (timeEl) timeEl.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    });
    video.addEventListener('play', () => {
      player.dataset.state = 'playing';
      if (video.readyState < 3 && buffering) buffering.hidden = false;
    });
    video.addEventListener('pause', () => {
      player.dataset.state = 'paused';
      if (buffering) buffering.hidden = true;
    });
    video.addEventListener('ended', () => {
      player.dataset.state = 'idle';
      if (buffering) buffering.hidden = true;
    });
  }

  function togglePlay() {
    if (!video || (fallback && !fallback.hidden)) return;
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
  }

  bigBtn?.addEventListener('click', togglePlay);
  playBtn?.addEventListener('click', togglePlay);
  video?.addEventListener('click', togglePlay);

  scrubber?.addEventListener('input', () => {
    if (!video || !video.duration) return;
    video.currentTime = (Number(scrubber.value) / 1000) * video.duration;
  });
  muteBtn?.addEventListener('click', () => {
    if (!video) return;
    video.muted = !video.muted;
    player.dataset.muted = String(video.muted);
  });
  fsBtn?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
  });

  heroWatchBtn?.addEventListener('click', () => {
    setTimeout(() => {
      if (currentMode === 'bilibili') {
        mountBilibili(true);
      } else if (video && fallback && fallback.hidden && video.paused) {
        video.play().catch(() => {});
      }
    }, 520);
  });

  setMode(currentMode);
}

/* ==========================================================================
   5. AI 伴学追问 & 一刀斩互动工坊
   ========================================================================== */
function initAiStudio() {
  const tabs = document.querySelectorAll('.mode-pill');
  const stage = document.getElementById('slashStage');
  const overlay = document.getElementById('slashedOverlay');
  const sourceTag = document.getElementById('demoSourceTag');
  const typeTag = document.getElementById('demoTypeTag');
  const qEl = document.getElementById('demoQuestion');
  const ctxEl = document.getElementById('demoContext');
  const input = document.getElementById('demoAnswerInput');
  const hint = document.getElementById('aiMemoryHint');
  const feed = document.getElementById('aiThread');
  const status = document.getElementById('aiStatus');
  const askBtn = document.getElementById('askAiBtn');
  const slashBtn = document.getElementById('slashBtn');
  const restoreBtn = document.getElementById('restoreSlashBtn');

  if (!stage || !qEl) return;

  let current = 'blank';
  let timer = null;

  function stopStream() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }
  function restore() {
    stage.classList.remove('is-slashing', 'is-slashed');
    if (overlay) overlay.hidden = true;
  }

  function load(key) {
    stopStream();
    restore();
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
    feed.innerHTML = '<div class="ai-bubble"><span class="ai-bubble-label">READY // 等待你的思考</span><p style="margin:0">拾知不会在你刚看到题时就剧透答案。点击左侧「提交并请 AI 追问」，体验 AI 如何结合历史错因步步引导你真正想明白。</p></div>';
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
        status.textContent = '诊断完成 · 可按 Z 斩题';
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

  function slash() {
    if (stage.classList.contains('is-slashed')) return;
    stage.classList.add('is-slashing');
    setTimeout(() => {
      stage.classList.add('is-slashed');
      if (overlay) overlay.hidden = false;
      status.textContent = '本轮已斩';
    }, 220);
    setTimeout(() => stage.classList.remove('is-slashing'), 480);
  }

  tabs.forEach((btn) => btn.addEventListener('click', () => load(btn.dataset.case)));
  askBtn?.addEventListener('click', streamAi);
  slashBtn?.addEventListener('click', slash);
  restoreBtn?.addEventListener('click', restore);

  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'z' || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const rect = stage.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > window.innerHeight * 0.1) {
      e.preventDefault();
      if (stage.classList.contains('is-slashed')) restore();
      else slash();
    }
  });

  load('blank');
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

window.addEventListener('DOMContentLoaded', () => {
  runPreloader();
  initCinema();
  initNav();
  initAiStudio();
  initLightbox();
  initDownload();
  initLightweightMotion();
});
