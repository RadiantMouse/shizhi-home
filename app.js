/* ==========================================================================
   拾知 · 升级版动态拼贴滚轴叙事与统一配置
   新宣传片跑完 / 安装包打好后，改下方 SHIZHI_CONFIG 即可 1 秒更新！
   ========================================================================== */

const SHIZHI_CONFIG = {
  promoVideo: {
    src: 'assets/promo.mp4',
    poster: 'assets/quiz_cockpit_2x.png'
  },
  download: {
    url: '',
    fileName: 'Shizhi-Setup.exe',
    buttonText: '下载拾知桌面版（Windows）'
  }
};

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
   1. 随时缓慢移动 + 鼠标柔光感应网格（React Bits Squares 灵感）
   ========================================================================== */
function createMovingGrid(canvas, opts) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = opts.size || 46;
  const speedX = prefersReduced ? 0 : (opts.speedX ?? 0.28);
  const speedY = prefersReduced ? 0 : (opts.speedY ?? 0.22);
  let ox = 0;
  let oy = 0;
  let w = 0;
  let h = 0;
  const mouse = { x: -9999, y: -9999 };
  const trail = new Map();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = opts.fullscreen
      ? { width: window.innerWidth, height: window.innerHeight }
      : canvas.parentElement.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width));
    h = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('mousemove', (e) => {
    if (opts.fullscreen) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    } else {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    }
  }, { passive: true });

  function draw() {
    ctx.clearRect(0, 0, w, h);

    ox = (ox + speedX) % size;
    oy = (oy + speedY) % size;

    // 柔和点亮鼠标经过的网格格点
    if (mouse.x > 0 && mouse.x < w && mouse.y > 0 && mouse.y < h) {
      const col = Math.floor((mouse.x - ox) / size);
      const row = Math.floor((mouse.y - oy) / size);
      const key = `${col},${row}`;
      trail.set(key, 1);
    }

    // 绘制渐隐的鼠标轨迹方块
    for (const [key, alpha] of trail.entries()) {
      const [col, row] = key.split(',').map(Number);
      const x = col * size + ox;
      const y = row * size + oy;
      ctx.fillStyle = opts.hoverColor.replace('{a}', (alpha * opts.hoverAlpha).toFixed(3));
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
      const next = alpha - 0.025;
      if (next <= 0) trail.delete(key);
      else trail.set(key, next);
    }

    // 绘制细工程网格线
    ctx.strokeStyle = opts.lineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox - size; x <= w + size; x += size) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, h);
    }
    for (let y = oy - size; y <= h + size; y += size) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(w, Math.round(y) + 0.5);
    }
    ctx.stroke();

    // 在部分交叉点画极细十字星刻度
    ctx.fillStyle = opts.dotColor;
    for (let x = ox; x <= w; x += size * 2) {
      for (let y = oy; y <= h; y += size * 2) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }

    if (!prefersReduced) {
      requestAnimationFrame(draw);
    }
  }

  draw();
}

/* ==========================================================================
   2. 丝滑滚轴叙事 + 字幕出现特效 + 重叠画廊摊开动效
   ========================================================================== */
function initMotionEngine() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 准备书摘逐字点亮（按逗号自然对称换行）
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
      frag.appendChild(span);
      if (idx === commaIdx && chars.length > 16) {
        frag.appendChild(document.createElement('br'));
      }
    });
    el.appendChild(frag);
  });

  if (prefersReduced) {
    document.querySelectorAll('.q-char').forEach((c) => c.classList.add('is-lit'));
    return;
  }

  // Lenis 惯性丝滑滚动
  let lenis = null;
  if (typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95
    });

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const loop = (t) => {
        lenis.raf(t);
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -76 });
        }
      });
    });
  }

  // 主路径：GSAP + ScrollTrigger
  if (window.gsap && window.ScrollTrigger) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // A. 首屏电影字幕遮罩上涌 + 副标题微模糊清晰聚焦
    const heroLines = document.querySelectorAll('[data-subtitle-hero] .title-line');
    if (heroLines.length) {
      gsap.from(heroLines, {
        yPercent: 115,
        opacity: 0,
        duration: 1.0,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'transform,opacity'
      });
    }

    gsap.from('.hero-copy [data-subtitle-blur]', {
      y: 18,
      opacity: 0,
      filter: 'blur(8px)',
      duration: 0.95,
      delay: 0.28,
      ease: 'power3.out',
      clearProps: 'transform,opacity,filter'
    });

    gsap.from('[data-hero-pop]', {
      y: 16,
      opacity: 0,
      duration: 0.85,
      delay: 0.42,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // B. 首屏主窗口 3D 滚轴扶正放大
    const heroWin = document.getElementById('heroAppWindow');
    if (heroWin) {
      gsap.fromTo(
        heroWin,
        { rotateX: 5.5, scale: 0.94, y: 16 },
        {
          rotateX: 0,
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom 52%',
            scrub: 0.65
          }
        }
      );
    }

    // C. 各幕主标题电影字幕出现特效（微模糊聚焦 + 上涌 + 字距微收）
    document.querySelectorAll('[data-subtitle-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        filter: 'blur(7px)',
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    document.querySelectorAll('section:not(#hero) [data-subtitle-blur]').forEach((el) => {
      gsap.from(el, {
        y: 22,
        opacity: 0,
        filter: 'blur(5px)',
        duration: 0.85,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity,filter',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    // D. 影院卡片推镜展开
    const cinemaCard = document.getElementById('cinemaCard');
    if (cinemaCard) {
      gsap.fromTo(
        cinemaCard,
        { scale: 0.93, y: 34 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: cinemaCard,
            start: 'top 92%',
            end: 'top 24%',
            scrub: 0.7
          }
        }
      );
    }

    // E. 书摘大金句：滚轴逐字微模糊聚焦 + 染色上浮
    quotes.forEach((quoteEl) => {
      const chars = quoteEl.querySelectorAll('.q-char');
      if (!chars.length) return;
      ScrollTrigger.create({
        trigger: quoteEl,
        start: 'top 90%',
        end: 'top 40%',
        scrub: true,
        onUpdate: (self) => {
          const litCount = Math.round(self.progress * chars.length);
          chars.forEach((c, idx) => c.classList.toggle('is-lit', idx < litCount));
        }
      });
    });

    // F. 第六幕重叠扇形扑克画廊：随滚轮从聚拢摊开成优雅扇形
    const fanCards = document.querySelectorAll('#fanDeck .fan-card');
    if (fanCards.length && window.innerWidth > 1120) {
      gsap.from(fanCards, {
        y: 56,
        opacity: 0,
        scale: 0.92,
        stagger: 0.1,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'opacity,scale',
        scrollTrigger: {
          trigger: '#fanDeck',
          start: 'top 82%',
          once: true
        }
      });
    }

    // G. 多层重叠卡片与元素视差
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const delta = Number(el.dataset.parallax) || 0;
      if (!delta) return;
      gsap.fromTo(
        el,
        { y: delta },
        {
          y: -delta,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65
          }
        }
      );
    });

    // H. 成组轻盈浮现
    document.querySelectorAll('[data-stagger-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-stagger-item]');
      if (!items.length) return;
      gsap.from(items, {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true
        }
      });
    });

    return;
  }

  // 离线原生降级兜底
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  let ticking = false;
  function nativeScroll() {
    ticking = false;
    const vh = window.innerHeight;
    quotes.forEach((q) => {
      const rect = q.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.45)));
      const chars = q.querySelectorAll('.q-char');
      const litCount = Math.round(p * chars.length);
      chars.forEach((c, idx) => c.classList.toggle('is-lit', idx < litCount));
    });
    parallaxEls.forEach((el) => {
      const delta = Number(el.dataset.parallax) || 0;
      const rect = (el.closest('section') || el).getBoundingClientRect();
      const ratio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const shift = Math.max(-delta, Math.min(delta, ratio * delta));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    });
  }
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(nativeScroll);
    }
  }, { passive: true });
  nativeScroll();
}

/* ==========================================================================
   3. 导航、影院、AI 一刀斩工坊、灯箱、空壳下载
   ========================================================================== */
function initNav() {
  const links = Array.from(document.querySelectorAll('.nav-links a[data-nav]'));
  const sections = links
    .map((a) => ({ a, el: document.getElementById(a.dataset.nav) }))
    .filter((item) => item.el);

  function syncActive() {
    const mid = window.scrollY + window.innerHeight * 0.35;
    let activeId = '';
    for (const { el } of sections) {
      if (mid >= el.offsetTop) activeId = el.id;
    }
    links.forEach((a) => a.classList.toggle('is-current', a.dataset.nav === activeId));
  }

  window.addEventListener('scroll', syncActive, { passive: true });
  syncActive();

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

function initCinema() {
  const player = document.getElementById('cinemaPlayer');
  const video = document.getElementById('promoVideo');
  const fallback = document.getElementById('cinemaFallback');
  const bigBtn = document.getElementById('cinemaPlayBig');
  const playBtn = document.getElementById('ctrlPlayPause');
  const muteBtn = document.getElementById('ctrlMute');
  const fsBtn = document.getElementById('ctrlFullscreen');
  const scrubber = document.getElementById('ctrlScrubber');
  const timeEl = document.getElementById('ctrlTime');
  const heroWatchBtn = document.getElementById('heroWatchBtn');

  if (!player || !video) return;

  if (SHIZHI_CONFIG.promoVideo.poster) video.poster = SHIZHI_CONFIG.promoVideo.poster;
  if (SHIZHI_CONFIG.promoVideo.src) video.src = SHIZHI_CONFIG.promoVideo.src;
  else showFallback();

  function showFallback() {
    if (fallback) fallback.hidden = false;
    if (bigBtn) bigBtn.hidden = true;
    const ctrls = document.getElementById('cinemaControls');
    if (ctrls) ctrls.hidden = true;
  }

  video.addEventListener('error', showFallback);
  video.addEventListener('loadedmetadata', () => {
    if (timeEl) timeEl.textContent = `00:00 / ${formatTime(video.duration)}`;
  });
  video.addEventListener('timeupdate', () => {
    if (!video.duration) return;
    if (scrubber) scrubber.value = String(Math.round((video.currentTime / video.duration) * 1000));
    if (timeEl) timeEl.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
  });
  video.addEventListener('play', () => { player.dataset.state = 'playing'; });
  video.addEventListener('pause', () => { player.dataset.state = 'paused'; });
  video.addEventListener('ended', () => { player.dataset.state = 'idle'; });

  function togglePlay() {
    if (fallback && !fallback.hidden) return;
    if (video.paused || video.ended) video.play().catch(() => {});
    else video.pause();
  }

  bigBtn?.addEventListener('click', togglePlay);
  playBtn?.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  scrubber?.addEventListener('input', () => {
    if (!video.duration) return;
    video.currentTime = (Number(scrubber.value) / 1000) * video.duration;
  });
  muteBtn?.addEventListener('click', () => {
    video.muted = !video.muted;
    player.dataset.muted = String(video.muted);
  });
  fsBtn?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
  });
  heroWatchBtn?.addEventListener('click', () => {
    setTimeout(() => {
      if (fallback && fallback.hidden && video.paused) video.play().catch(() => {});
    }, 650);
  });
}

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
  // 全页底层温柔流动网格
  createMovingGrid(document.getElementById('ambientGridCanvas'), {
    fullscreen: true,
    size: 52,
    speedX: 0.22,
    speedY: 0.16,
    lineColor: 'rgba(22, 72, 184, 0.055)',
    dotColor: 'rgba(232, 106, 31, 0.14)',
    hoverColor: 'rgba(22, 72, 184, {a})',
    hoverAlpha: 0.08
  });

  // 首屏大画布专属流动网格（速度稍快、橙蓝微光响应鼠标）
  createMovingGrid(document.getElementById('heroGridCanvas'), {
    fullscreen: false,
    size: 44,
    speedX: -0.32,
    speedY: 0.24,
    lineColor: 'rgba(22, 72, 184, 0.08)',
    dotColor: 'rgba(232, 106, 31, 0.22)',
    hoverColor: 'rgba(255, 129, 44, {a})',
    hoverAlpha: 0.14
  });

  initNav();
  initCinema();
  initAiStudio();
  initLightbox();
  initDownload();
  initMotionEngine();
});
