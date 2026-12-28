/* ==========================================================================
   GO.Land Interactive Motion Engine
   Apple HIG + Material Design 3 | Zero dependencies | Compositor-first
   ========================================================================== */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     0. Header scroll state, Mobile Drawer & Active Nav Spring Pill
     ------------------------------------------------------------------------ */
  const header = $('#site-header');
  const mobileBtn = $('#mobile-menu-btn');
  const mobileDrawer = $('#mobile-drawer');
  const navLinksWrap = $('#nav-links');
  const navPill = $('#nav-pill');
  const navAnchors = $$('a[data-nav]', navLinksWrap);

  function updateHeaderScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  function closeMobileDrawer() {
    mobileDrawer.hidden = true;
    mobileBtn.setAttribute('aria-expanded', 'false');
  }
  mobileBtn.addEventListener('click', () => {
    const isOpen = !mobileDrawer.hidden;
    mobileDrawer.hidden = isOpen;
    mobileBtn.setAttribute('aria-expanded', String(!isOpen));
  });
  $$('.drawer-link', mobileDrawer).forEach((el) => {
    el.addEventListener('click', closeMobileDrawer);
  });

  function positionPill(pill, target, container) {
    if (!pill || !target || !container) return;
    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    if (!tRect.width) return;
    pill.style.width = `${tRect.width}px`;
    pill.style.transform = `translateX(${tRect.left - cRect.left}px)`;
    pill.style.opacity = '1';
  }

  const sectionIds = ['worlds', 'range', 'gallery', 'planner'];
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeLink = navAnchors.find((a) => a.dataset.nav === entry.target.id);
        navAnchors.forEach((a) => a.classList.toggle('is-active', a === activeLink));
        if (activeLink) positionPill(navPill, activeLink, navLinksWrap);
      });
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) navObserver.observe(el);
  });

  /* Fallback for Scroll Progress Bar if CSS animation-timeline unsupported */
  if (!CSS.supports('animation-timeline', 'scroll()')) {
    const progressEl = $('#scroll-progress');
    const syncProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener('scroll', syncProgress, { passive: true });
    syncProgress();
  }

  /* ------------------------------------------------------------------------
     1. Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     2. Interactive Kinetic Hero World Switcher + Ambient Canvas
     ------------------------------------------------------------------------ */
  const heroWorlds = [
    {
      kicker: 'Main Street · Two-Level Arena',
      word: 'Four worlds.',
      accent: '#ee5244',
      lead: 'Step from fog-lit Wild West Laser Tag into free-roam GO.Land VR, roll timber bowling lanes beside the bar, and gather upstairs in the loft.'
    },
    {
      kicker: 'GO.Land VR · Free-Roam Court',
      word: 'Zero cables.',
      accent: '#3be882',
      lead: 'Move freely with your squad across our signature forest-green and amber court while friends cheer live from the leather spectator lounge.'
    },
    {
      kicker: 'Boutique Lanes · Bar & Kitchen',
      word: 'Roll & unwind.',
      accent: '#f0b35a',
      lead: 'Sunlit timber columns, smooth hardwood lanes, cold bottles, and hot plates framing sweeping views of green hills.'
    },
    {
      kicker: 'Upper Mezzanine · Private Events',
      word: 'Celebrate big.',
      accent: '#e08962',
      lead: 'Host birthdays and team nights above the bowling lanes with long wooden tables, pizza, cake, balloons, and custom chalkboard walls.'
    }
  ];

  const heroStage = $('#hero-stage');
  const heroSlides = $$('.hero-slide', heroStage);
  const worldChips = $$('[data-switch-world]');
  const heroKicker = $('#hero-world-kicker');
  const heroDynamicWord = $('#hero-dynamic-word');
  const heroLead = $('#hero-lead');
  const heroGeoLayer = $('#hero-geo-layer');

  let activeWorldIdx = 0;
  let heroTimer = null;

  function switchHeroWorld(idx, userTriggered = false) {
    if (idx === activeWorldIdx && userTriggered) return;
    const prevSlide = heroSlides[activeWorldIdx];
    const nextSlide = heroSlides[idx];

    if (prevSlide && prevSlide !== nextSlide) {
      prevSlide.classList.remove('is-active');
      prevSlide.classList.add('is-exiting');
      setTimeout(() => prevSlide.classList.remove('is-exiting'), 800);
    }

    nextSlide.classList.add('is-active');
    activeWorldIdx = idx;

    const info = heroWorlds[idx];
    document.documentElement.style.setProperty('--active-accent', info.accent);
    heroKicker.textContent = info.kicker;
    heroDynamicWord.textContent = info.word;
    heroDynamicWord.style.color = info.accent;
    heroLead.textContent = info.lead;

    worldChips.forEach((chip, i) => {
      const selected = i === idx;
      chip.classList.toggle('is-active', selected);
      chip.setAttribute('aria-selected', String(selected));
    });

    if (userTriggered) restartHeroCycle();
  }

  function restartHeroCycle() {
    clearInterval(heroTimer);
    if (reduceMotion) return;
    heroTimer = setInterval(() => {
      switchHeroWorld((activeWorldIdx + 1) % heroWorlds.length, false);
    }, 6800);
  }

  worldChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      switchHeroWorld(Number(chip.dataset.switchWorld), true);
    });
  });

  const heroSection = $('#hero');
  heroSection.addEventListener('mouseenter', () => clearInterval(heroTimer));
  heroSection.addEventListener('mouseleave', () => restartHeroCycle());
  restartHeroCycle();

  /* Pointer-driven subtle depth parallax on geometric hero shards */
  if (finePointer && !reduceMotion) {
    const shards = $$('.geo-shard', heroGeoLayer);
    heroSection.addEventListener('pointermove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      shards.forEach((shard, i) => {
        const depth = (i + 1) * 18;
        shard.style.transform = `translate3d(${nx * depth}px, ${ny * depth}px, 0) rotate(${nx * 8}deg)`;
      });
    });

    /* Magnetic CTA micro-pull */
    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* Ambient golden ember & geometric dust canvas */
  const ambientCanvas = $('#ambient-canvas');
  if (ambientCanvas && !reduceMotion) {
    const ctx = ambientCanvas.getContext('2d');
    let cw = 0, ch = 0, heroVisible = true;
    const particles = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00018 - Math.random() * 0.00045,
      alpha: 0.2 + Math.random() * 0.55,
      isTriangle: Math.random() > 0.72,
      color: Math.random() > 0.4 ? '#f0b35a' : '#3be882'
    }));

    function resizeAmbient() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = ambientCanvas.clientWidth;
      ch = ambientCanvas.clientHeight;
      ambientCanvas.width = cw * dpr;
      ambientCanvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeAmbient();
    window.addEventListener('resize', resizeAmbient);

    const heroVisObs = new IntersectionObserver(
      (entries) => { heroVisible = entries[0].isIntersecting; },
      { threshold: 0 }
    );
    heroVisObs.observe(heroSection);

    function drawAmbient() {
      if (heroVisible && cw > 0 && ch > 0) {
        ctx.clearRect(0, 0, cw, ch);
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;

          const px = p.x * cw;
          const py = p.y * ch;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;

          if (p.isTriangle) {
            const s = p.r * 2.6;
            ctx.beginPath();
            ctx.moveTo(px, py - s);
            ctx.lineTo(px + s * 0.85, py + s * 0.7);
            ctx.lineTo(px - s * 0.85, py + s * 0.7);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(drawAmbient);
    }
    requestAnimationFrame(drawAmbient);
  }

  /* ------------------------------------------------------------------------
     3. Dual Scroll-Velocity Kinetic Ticker
     ------------------------------------------------------------------------ */
  const tickerRows = $$('.ticker-row');
  if (tickerRows.length && !reduceMotion) {
    const state = tickerRows.map((row) => ({
      track: $('.ticker-track', row),
      dir: Number(row.dataset.direction) || -1,
      x: 0,
      speed: 0.45
    }));
    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    window.addEventListener('scroll', () => {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(8, scrollBoost + dy * 0.08);
    }, { passive: true });

    function tickMarquee() {
      scrollBoost *= 0.92;
      state.forEach((item) => {
        const halfWidth = item.track.scrollWidth / 2;
        if (!halfWidth) return;
        item.x += (item.speed + scrollBoost * 0.45) * item.dir;
        if (item.dir < 0 && item.x <= -halfWidth) item.x += halfWidth;
        if (item.dir > 0 && item.x >= 0) item.x -= halfWidth;
        item.track.style.transform = `translate3d(${item.x}px, 0, 0)`;
      });
      requestAnimationFrame(tickMarquee);
    }
    state.forEach((item) => {
      if (item.dir > 0) item.x = -item.track.scrollWidth / 2;
    });
    requestAnimationFrame(tickMarquee);
  }

  /* ------------------------------------------------------------------------
     4. Scrollytelling List-Detail World Journey + Hotspots
     ------------------------------------------------------------------------ */
  const journeyStage = $('#journey-stage');
  const journeyFrames = $$('.journey-frame', journeyStage);
  const journeySteps = $$('.journey-step');
  const stageBadge = $('#stage-badge');
  const hotspotPopover = $('#hotspot-popover');
  const popoverTitle = $('#popover-title');
  const popoverBody = $('#popover-body');
  const popoverClose = $('#popover-close');

  const stageBadges = [
    'Floor 1 · Main Street',
    'Floor 1 · GO.Land VR',
    'Level 2 · Timber Maze',
    'Main Hall · Bowling & Bar',
    'Mezzanine · Birthday Loft'
  ];

  let activeStepIdx = 0;
  function setJourneyStep(idx) {
    if (idx === activeStepIdx) return;
    activeStepIdx = idx;
    journeyFrames.forEach((f, i) => f.classList.toggle('is-active', i === idx));
    journeySteps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    stageBadge.textContent = stageBadges[idx] || '';
    hotspotPopover.hidden = true;
  }

  const stepObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setJourneyStep(Number(entry.target.dataset.step));
        }
      });
    },
    { rootMargin: '-38% 0px -42% 0px', threshold: 0.1 }
  );
  journeySteps.forEach((step) => {
    stepObserver.observe(step);
    step.addEventListener('click', () => setJourneyStep(Number(step.dataset.step)));
    step.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setJourneyStep(Number(step.dataset.step));
      }
    });
  });

  $$('.atmo-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.atmo-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      journeyStage.dataset.atmo = btn.dataset.atmo;
    });
  });

  $$('.hotspot').forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      popoverTitle.textContent = pin.dataset.title;
      popoverBody.textContent = pin.dataset.body;
      hotspotPopover.hidden = false;
    });
  });
  popoverClose.addEventListener('click', () => { hotspotPopover.hidden = true; });

  /* ------------------------------------------------------------------------
     5. Playable Interactive Laser Tag Crossfire Range
     ------------------------------------------------------------------------ */
  const rangeViewport = $('#range-viewport');
  const rangeBgImg = $('#range-bg-img');
  const laserSvg = $('#laser-svg');
  const targetLayer = $('#target-layer');
  const popupLayer = $('#popup-layer');
  const reticle = $('#reticle');
  const rangeOverlay = $('#range-overlay');
  const rangeOverlayTitle = $('#range-overlay-title');
  const rangeOverlayDesc = $('#range-overlay-desc');
  const startRangeBtn = $('#start-range-btn');
  const soundToggle = $('#sound-toggle');

  const hudScore = $('#hud-score');
  const hudCombo = $('#hud-combo');
  const hudTime = $('#hud-time');
  const hudBest = $('#hud-best');

  const mapConfigs = {
    saloon: {
      img: 'assets/saloon-lasertag.webp',
      spots: [
        [24, 52], [42, 48], [50, 44], [58, 57], [68, 50],
        [37, 13], [59, 13], [16, 46], [83, 47], [49, 28]
      ]
    },
    balcony: {
      img: 'assets/lasertag-balcony.webp',
      spots: [
        [12, 42], [20, 41], [31, 41], [36, 41], [47, 41],
        [63, 57], [14, 71], [19, 86], [46, 56], [76, 48]
      ]
    }
  };

  let rangeMap = 'saloon';
  let rangeSquad = 'emerald';
  let soundOn = false;
  let audioCtx = null;

  let playing = false;
  let score = 0;
  let combo = 1;
  let hits = 0;
  let timeLeft = 20;
  let roundTimer = null;
  let spawnTimer = null;
  let bestScore = Number(localStorage.getItem('goland_range_best') || 0);
  hudBest.textContent = String(bestScore).padStart(4, '0');

  function playLaserSound(hit = false) {
    if (!soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = hit ? 'triangle' : 'sawtooth';
      const now = audioCtx.currentTime;
      osc.frequency.setValueAtTime(hit ? 920 : 640, now);
      osc.frequency.exponentialRampToValueAtTime(hit ? 1480 : 120, now + (hit ? 0.09 : 0.14));
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (hit ? 0.11 : 0.15));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (_) { /* ignore audio errors */ }
  }

  soundToggle.addEventListener('click', () => {
    soundOn = !soundOn;
    soundToggle.setAttribute('aria-pressed', String(soundOn));
  });

  $$('[data-map]').forEach((btn) => {
    btn.addEventListener('click', () => {
      rangeMap = btn.dataset.map;
      rangeViewport.dataset.map = rangeMap;
      rangeBgImg.src = mapConfigs[rangeMap].img;
      $$('[data-map]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  $$('[data-squad]').forEach((btn) => {
    btn.addEventListener('click', () => {
      rangeSquad = btn.dataset.squad;
      rangeViewport.dataset.squad = rangeSquad;
      $$('[data-squad]').forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });

  if (finePointer) {
    rangeViewport.addEventListener('pointermove', (e) => {
      if (!playing) return;
      const r = rangeViewport.getBoundingClientRect();
      const x = e.clientX - r.left - 26;
      const y = e.clientY - r.top - 26;
      reticle.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
  }

  function fireBeam(targetXPercent, targetYPercent) {
    const color = rangeSquad === 'emerald' ? '#3be882' : '#ee5244';
    const x2 = targetXPercent * 10;
    const y2 = targetYPercent * 5.6;
    const startX = rangeSquad === 'emerald' ? 180 : 820;

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', String(startX));
    line.setAttribute('y1', '560');
    line.setAttribute('x2', String(x2));
    line.setAttribute('y2', String(y2));
    line.setAttribute('stroke', color);
    line.classList.add('laser-beam');
    line.style.filter = `drop-shadow(0 0 8px ${color})`;
    laserSvg.appendChild(line);
    setTimeout(() => line.remove(), 290);

    if (!reduceMotion) {
      rangeViewport.classList.remove('is-recoil');
      void rangeViewport.offsetWidth;
      rangeViewport.classList.add('is-recoil');
    }
  }

  function spawnPopup(xPct, yPct, text) {
    const pop = document.createElement('span');
    pop.className = 'score-pop';
    pop.textContent = text;
    pop.style.left = `${xPct}%`;
    pop.style.top = `${yPct}%`;
    popupLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 660);
  }

  function spawnTarget() {
    if (!playing) return;
    if (targetLayer.children.length >= 4) return;

    const spots = mapConfigs[rangeMap].spots;
    const occupied = new Set(Array.from(targetLayer.children).map((el) => `${el.style.left},${el.style.top}`));
    const freeSpots = spots.filter(([sx, sy]) => !occupied.has(`${sx}%,${sy}%`));
    const pool = freeSpots.length ? freeSpots : spots;
    const [tx, ty] = pool[Math.floor(Math.random() * pool.length)];
    const enemyColor = rangeSquad === 'emerald' ? '#ee5244' : '#3be882';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vest-target';
    btn.setAttribute('aria-label', 'Tag enemy vest beacon');
    btn.style.left = `${tx}%`;
    btn.style.top = `${ty}%`;
    btn.style.setProperty('--target-color', enemyColor);

    const expireTimer = setTimeout(() => {
      if (btn.isConnected && !btn.classList.contains('is-hit')) {
        combo = 1;
        hudCombo.textContent = `×${combo}`;
        btn.remove();
      }
    }, 1850);

    btn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (!playing || btn.classList.contains('is-hit')) return;
      clearTimeout(expireTimer);
      btn.classList.add('is-hit');
      hits += 1;
      const pts = 100 * combo;
      score += pts;
      combo = Math.min(5, combo + 1);
      hudScore.textContent = String(score).padStart(4, '0');
      hudCombo.textContent = `×${combo}`;
      fireBeam(tx, ty);
      spawnPopup(tx, ty, `+${pts}`);
      playLaserSound(true);
      setTimeout(() => btn.remove(), 270);
    });

    targetLayer.appendChild(btn);
  }

  rangeViewport.addEventListener('pointerdown', (e) => {
    if (!playing || e.target.closest('.vest-target')) return;
    const r = rangeViewport.getBoundingClientRect();
    const xp = ((e.clientX - r.left) / r.width) * 100;
    const yp = ((e.clientY - r.top) / r.height) * 100;
    combo = 1;
    hudCombo.textContent = `×${combo}`;
    fireBeam(xp, yp);
    playLaserSound(false);
  });

  function startRangeRound() {
    clearInterval(roundTimer);
    clearInterval(spawnTimer);
    targetLayer.innerHTML = '';
    popupLayer.innerHTML = '';
    score = 0;
    combo = 1;
    hits = 0;
    timeLeft = 20;
    playing = true;
    rangeOverlay.hidden = true;
    rangeViewport.classList.add('is-playing');
    hudScore.textContent = '0000';
    hudCombo.textContent = '×1';
    hudTime.textContent = '20.0';

    spawnTarget();
    setTimeout(spawnTarget, 320);

    spawnTimer = setInterval(spawnTarget, 760);
    roundTimer = setInterval(() => {
      timeLeft = Math.max(0, timeLeft - 0.1);
      hudTime.textContent = timeLeft.toFixed(1);
      if (timeLeft <= 0) finishRangeRound();
    }, 100);
  }

  function finishRangeRound() {
    playing = false;
    clearInterval(roundTimer);
    clearInterval(spawnTimer);
    rangeViewport.classList.remove('is-playing');
    targetLayer.innerHTML = '';

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('goland_range_best', String(bestScore));
      hudBest.textContent = String(bestScore).padStart(4, '0');
    }

    rangeOverlayTitle.textContent = `Score: ${score}`;
    rangeOverlayDesc.textContent = `${hits} beacon tags landed in 20 seconds. Best score: ${bestScore}. Switch maps or squad vests to play again.`;
    startRangeBtn.textContent = 'Play Another Round';
    rangeOverlay.hidden = false;
  }

  startRangeBtn.addEventListener('click', startRangeRound);

  /* ------------------------------------------------------------------------
     6. Parallax Filmstrip JS Fallback (when view-timeline unsupported)
     ------------------------------------------------------------------------ */
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)') && !reduceMotion) {
    const filmBand = $('.filmstrip-band');
    const leftTrack = $('.filmstrip-track.track-left');
    const rightTrack = $('.filmstrip-track.track-right');
    if (filmBand && leftTrack && rightTrack) {
      const updateFilm = () => {
        const rect = filmBand.getBoundingClientRect();
        const winH = window.innerHeight;
        if (rect.bottom < 0 || rect.top > winH) return;
        const pct = (winH - rect.top) / (winH + rect.height);
        const shift = (pct - 0.5) * 10;
        leftTrack.style.transform = `translate3d(${-shift}%, 0, 0)`;
        rightTrack.style.transform = `translate3d(${shift}%, 0, 0)`;
      };
      window.addEventListener('scroll', updateFilm, { passive: true });
      updateFilm();
    }
  }

  /* ------------------------------------------------------------------------
     7. Spatial 3D Gallery Deck + Filter Spring Pill + View Transitions + Lightbox
     ------------------------------------------------------------------------ */
  const filterTabs = $('#filter-tabs');
  const filterPill = $('#filter-pill');
  const filterBtns = $$('.filter-btn', filterTabs);
  const galleryCards = $$('.gallery-card');

  const initialFilter = $('.filter-btn.is-active', filterTabs);
  if (initialFilter) {
    requestAnimationFrame(() => positionPill(filterPill, initialFilter, filterTabs));
  }
  window.addEventListener('resize', () => {
    const active = $('.filter-btn.is-active', filterTabs);
    if (active) positionPill(filterPill, active, filterTabs);
    const activeNav = $('a.is-active', navLinksWrap);
    if (activeNav) positionPill(navPill, activeNav, navLinksWrap);
  });

  function applyGalleryFilter(category) {
    const updateDOM = () => {
      galleryCards.forEach((card) => {
        card.hidden = category !== 'all' && card.dataset.category !== category;
      });
    };
    if (document.startViewTransition && !reduceMotion) {
      document.startViewTransition(updateDOM);
    } else {
      updateDOM();
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      positionPill(filterPill, btn, filterTabs);
      applyGalleryFilter(btn.dataset.filter);
    });
  });

  /* 3D Perspective Cursor Tilt + Specular Glare */
  if (finePointer && !reduceMotion) {
    galleryCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const ry = (px - 0.5) * 10;
        const rx = (0.5 - py) * 8;
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Lightbox Dialog */
  const lightbox = $('#lightbox-dialog');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxDesc = $('#lightbox-desc');
  const lightboxCount = $('#lightbox-count');
  let lightboxIdx = 0;

  const lightboxItems = galleryCards.map((card) => ({
    src: $('source', card)?.srcset || $('img', card).src,
    alt: $('img', card).alt,
    caption: card.dataset.caption,
    desc: card.dataset.desc
  }));

  function showLightbox(idx) {
    lightboxIdx = (idx + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[lightboxIdx];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
    lightboxDesc.textContent = item.desc;
    lightboxCount.textContent = `${lightboxIdx + 1} / ${lightboxItems.length}`;
    if (!lightbox.open) lightbox.showModal();
  }

  galleryCards.forEach((card, i) => {
    card.addEventListener('click', () => showLightbox(i));
  });
  $('#lightbox-close').addEventListener('click', () => lightbox.close());
  $('#lightbox-prev').addEventListener('click', () => showLightbox(lightboxIdx - 1));
  $('#lightbox-next').addEventListener('click', () => showLightbox(lightboxIdx + 1));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') showLightbox(lightboxIdx - 1);
    if (e.key === 'ArrowRight') showLightbox(lightboxIdx + 1);
  });

  /* ------------------------------------------------------------------------
     8. Interactive Bowling Lane Simulator ("Roll a Quick Frame")
     ------------------------------------------------------------------------ */
  const pinsLayer = $('#pins-layer');
  const bowlingBall = $('#bowling-ball');
  const bowlBtn = $('#bowl-btn');
  const resetPinsBtn = $('#reset-pins-btn');
  const powerFill = $('#power-fill');
  const bowlStatus = $('#bowl-status');
  const bowlScoreReadout = $('#bowl-score-readout');
  const confettiCanvas = $('#lane-confetti');

  const pinCoords = [
    [526, 120],
    [548, 108], [548, 132],
    [570, 96], [570, 120], [570, 144],
    [592, 84], [592, 108], [592, 132], [592, 156]
  ];

  let pinEls = [];
  let strikes = 0;
  let charging = false;
  let rolling = false;
  let power = 0;
  let powerDir = 1;
  let chargeRaf = null;

  function renderPins() {
    pinsLayer.innerHTML = '';
    pinEls = pinCoords.map(([x, y]) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${x}, ${y})`);
      g.style.transition = 'transform 480ms cubic-bezier(0.23, 1, 0.32, 1), opacity 420ms ease';

      const body = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      body.setAttribute('r', '9');
      body.setAttribute('fill', '#fbf7ef');
      body.setAttribute('stroke', '#b86b49');
      body.setAttribute('stroke-width', '2.5');
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '2.5');
      dot.setAttribute('fill', '#d98a32');
      g.append(body, dot);
      pinsLayer.appendChild(g);
      return { el: g, x, y, down: false };
    });
    bowlingBall.style.transition = 'none';
    bowlingBall.setAttribute('transform', 'translate(64, 120)');
    power = 0;
    powerFill.style.transform = 'scaleX(0)';
    bowlStatus.textContent = 'Hold to charge, release to roll';
    rolling = false;
  }
  renderPins();

  function fireConfetti() {
    if (reduceMotion || !confettiCanvas) return;
    const ctx = confettiCanvas.getContext('2d');
    const w = (confettiCanvas.width = confettiCanvas.clientWidth);
    const h = (confettiCanvas.height = confettiCanvas.clientHeight);
    const colors = ['#2d6046', '#d98a32', '#f0b35a', '#b86b49', '#ee5244'];
    const bits = Array.from({ length: 46 }, () => ({
      x: w * 0.8,
      y: h * 0.5,
      vx: -2 - Math.random() * 6,
      vy: -6 + Math.random() * 8,
      s: 4 + Math.random() * 5,
      c: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));
    function step() {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const b of bits) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.22;
        b.life -= 0.02;
        if (b.life > 0) {
          alive = true;
          ctx.globalAlpha = b.life;
          ctx.fillStyle = b.c;
          ctx.fillRect(b.x, b.y, b.s, b.s);
        }
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function releaseRoll(usedPower) {
    if (rolling) return;
    rolling = true;
    const sweet = usedPower >= 0.62 && usedPower <= 0.88;
    const curveY = sweet ? 120 : usedPower < 0.62 ? 138 : 102;
    bowlStatus.textContent = sweet ? 'Golden pocket!' : 'Rolling down the lane...';

    bowlingBall.style.transition = `transform ${reduceMotion ? 50 : 620}ms cubic-bezier(0.32, 0.72, 0, 1)`;
    bowlingBall.setAttribute('transform', `translate(596, ${curveY}) scale(0.84)`);

    setTimeout(() => {
      const knockCount = sweet ? 10 : Math.max(4, Math.min(9, Math.round(usedPower * 10)));
      const shuffled = [...pinEls].sort((a, b) => Math.abs(a.y - curveY) - Math.abs(b.y - curveY));
      shuffled.slice(0, knockCount).forEach((pin, idx) => {
        pin.down = true;
        const spreadX = 18 + Math.random() * 44;
        const spreadY = (Math.random() - 0.5) * 80;
        const rot = (Math.random() - 0.5) * 140;
        setTimeout(() => {
          pin.el.setAttribute('transform', `translate(${pin.x + spreadX}, ${pin.y + spreadY}) rotate(${rot})`);
          pin.el.style.opacity = '0.28';
        }, idx * 28);
      });

      if (knockCount === 10) {
        strikes += 1;
        bowlScoreReadout.textContent = `Strikes: ${strikes}`;
        bowlStatus.textContent = 'STRIKE! All 10 pins down!';
        fireConfetti();
      } else {
        bowlStatus.textContent = `${knockCount} pins knocked down!`;
      }
      rolling = false;
    }, reduceMotion ? 60 : 540);
  }

  function chargeLoop() {
    if (!charging) return;
    power += 0.022 * powerDir;
    if (power >= 1) { power = 1; powerDir = -1; }
    if (power <= 0.1) { power = 0.1; powerDir = 1; }
    powerFill.style.transform = `scaleX(${power})`;
    chargeRaf = requestAnimationFrame(chargeLoop);
  }

  let chargeStartAt = 0;
  bowlBtn.addEventListener('pointerdown', () => {
    if (rolling) return;
    charging = true;
    chargeStartAt = performance.now();
    power = 0.15;
    powerDir = 1;
    bowlStatus.textContent = 'Aim for the amber zone...';
    chargeRaf = requestAnimationFrame(chargeLoop);
  });
  window.addEventListener('pointerup', () => {
    if (!charging) return;
    charging = false;
    cancelAnimationFrame(chargeRaf);
    const heldMs = performance.now() - chargeStartAt;
    const used = heldMs < 180 ? 0.68 + Math.random() * 0.2 : power;
    if (heldMs < 180) powerFill.style.transform = `scaleX(${used})`;
    releaseRoll(used);
  });
  bowlBtn.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !charging && !rolling) {
      e.preventDefault();
      const target = 0.74 + (Math.random() - 0.5) * 0.18;
      powerFill.style.transform = `scaleX(${target})`;
      releaseRoll(target);
    }
  });
  resetPinsBtn.addEventListener('click', renderPins);

  /* ------------------------------------------------------------------------
     9. M3 Supporting-Pane Group Planner
     ------------------------------------------------------------------------ */
  const groupSlider = $('#group-size');
  const groupValue = $('#group-size-value');
  const occasionBtns = $$('[data-occasion]');
  const activityTiles = $$('.activity-tile');
  const summaryOccasion = $('#summary-occasion');
  const summaryDuration = $('#summary-duration');
  const summaryRec = $('#summary-rec');
  const timelineBar = $('#timeline-bar');
  const timelineLegend = $('#timeline-legend');
  const planDialog = $('#plan-dialog');
  const planCode = $('#plan-code');

  let selectedOccasion = 'Friends Night';

  function formatDuration(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m}m`;
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }

  function updatePlanner() {
    const guests = Number(groupSlider.value);
    groupValue.textContent = `${guests} guests`;
    summaryOccasion.textContent = `${selectedOccasion} · Preview`;

    const chosen = activityTiles.filter((t) => t.classList.contains('is-selected'));
    const totalMins = chosen.reduce((sum, t) => sum + Number(t.dataset.mins), 0);
    summaryDuration.textContent = totalMins ? formatDuration(totalMins) : '0m';

    if (guests <= 8) {
      summaryRec.textContent = 'Play together as one squad — smooth back-to-back rotation across every selected zone.';
    } else if (guests <= 18) {
      const squad = Math.ceil(guests / 2);
      summaryRec.textContent = `Split into 2 rotating squads of ${squad} so Laser Tag, VR, and Bowling stay lively.`;
    } else {
      const squads = Math.ceil(guests / 10);
      summaryRec.textContent = `Ideal for ${squads} rotating teams with a dedicated Loft & Bar anchor between rounds.`;
    }

    timelineBar.innerHTML = '';
    timelineLegend.innerHTML = '';
    if (!chosen.length) {
      const li = document.createElement('li');
      li.textContent = 'Select at least one experience to build your flow.';
      timelineLegend.appendChild(li);
      return;
    }

    chosen.forEach((tile) => {
      const mins = Number(tile.dataset.mins);
      const label = tile.dataset.label;
      const color = tile.dataset.color;

      const seg = document.createElement('div');
      seg.className = 'timeline-seg';
      seg.style.flexGrow = String(mins);
      seg.style.background = color;
      seg.title = `${label}: ${mins} min`;
      timelineBar.appendChild(seg);

      const li = document.createElement('li');
      li.innerHTML = `<span class="legend-left"><span class="legend-dot" style="background:${color}"></span>${label}</span><span class="mono">${mins} min</span>`;
      timelineLegend.appendChild(li);
    });
  }

  groupSlider.addEventListener('input', updatePlanner);
  occasionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedOccasion = btn.dataset.occasion;
      occasionBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      updatePlanner();
    });
  });
  activityTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      const next = !tile.classList.contains('is-selected');
      tile.classList.toggle('is-selected', next);
      tile.setAttribute('aria-pressed', String(next));
      updatePlanner();
    });
  });
  updatePlanner();

  $('#open-plan-summary').addEventListener('click', () => {
    const guests = groupSlider.value;
    const chosen = activityTiles
      .filter((t) => t.classList.contains('is-selected'))
      .map((t, i) => `${i + 1}. ${t.dataset.label} (${t.dataset.mins} min)`);
    const lines = [
      `GO.Land Session Outline (Sample Preview)`,
      `Occasion: ${selectedOccasion}`,
      `Group Size: ${guests} guests`,
      `Estimated Flow: ${summaryDuration.textContent}`,
      ``,
      ...(chosen.length ? chosen : ['(No activities selected yet)']),
      ``,
      `Note: Contact GO.Land directly to confirm real availability.`
    ];
    planCode.textContent = lines.join('\n');
    planDialog.showModal();
  });
  $('#plan-close').addEventListener('click', () => planDialog.close());
  $('#plan-done-btn').addEventListener('click', () => planDialog.close());
  planDialog.addEventListener('click', (e) => {
    if (e.target === planDialog) planDialog.close();
  });
  $('#copy-plan-btn').addEventListener('click', async () => {
    const btn = $('#copy-plan-btn');
    try {
      await navigator.clipboard.writeText(planCode.textContent);
      btn.textContent = 'Copied!';
    } catch (_) {
      btn.textContent = 'Select text to copy';
    }
    setTimeout(() => { btn.textContent = 'Copy Summary'; }, 1800);
  });

  /* ------------------------------------------------------------------------
     10. Design System Tokens Inspector (Jackmudr Method Live Spec)
     ------------------------------------------------------------------------ */
  const tokensDialog = $('#tokens-dialog');
  const bpChip = $('#live-breakpoint-chip');
  const inspectorViewport = $('#inspector-viewport');
  const inspectorClass = $('#inspector-class');

  function getSizeClass(w) {
    if (w < 600) return 'Compact';
    if (w < 840) return 'Medium';
    if (w < 1200) return 'Expanded';
    if (w < 1600) return 'Large';
    return 'Extra-large';
  }

  function updateViewportBadge() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cls = getSizeClass(w);
    bpChip.textContent = cls;
    inspectorViewport.textContent = `${w} × ${h}px`;
    inspectorClass.textContent = `M3 ${cls}`;
  }
  window.addEventListener('resize', updateViewportBadge);
  updateViewportBadge();

  const swatches = [
    ['Void', '#12100d'],
    ['Base', '#1a1612'],
    ['Cream', '#f2eadc'],
    ['Forest', '#2d6046'],
    ['Amber', '#d98a32'],
    ['Terracotta', '#b86b49'],
    ['Emerald', '#3be882'],
    ['Ember', '#ee5244']
  ];
  const swatchGrid = $('#swatch-grid');
  swatches.forEach(([name, hex]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch-btn';
    b.innerHTML = `<span class="swatch-color" style="background:${hex}"></span><strong>${name}</strong><small class="mono">${hex}</small>`;
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(hex); } catch (_) {}
      const sm = $('small', b);
      sm.textContent = 'Copied!';
      setTimeout(() => { sm.textContent = hex; }, 1200);
    });
    swatchGrid.appendChild(b);
  });

  const spacingScale = [
    ['space-1', 4],
    ['space-2', 8],
    ['space-4', 16],
    ['space-6', 24],
    ['space-8', 32],
    ['space-12', 48],
    ['space-16', 64],
    ['space-24', 96]
  ];
  const spacingBars = $('#spacing-bars');
  spacingScale.forEach(([tok, px]) => {
    const row = document.createElement('div');
    row.className = 'spacing-row';
    const pct = Math.round((px / 96) * 100);
    row.innerHTML = `<span class="mono">${px}px</span><span class="spacing-bar" style="width:${pct}%" title="--${tok}: ${px}px"></span>`;
    spacingBars.appendChild(row);
  });

  const openTokens = () => {
    updateViewportBadge();
    tokensDialog.showModal();
  };
  $('#open-tokens-btn').addEventListener('click', openTokens);
  $('#open-tokens-mobile').addEventListener('click', openTokens);
  $('#tokens-close').addEventListener('click', () => tokensDialog.close());
  tokensDialog.addEventListener('click', (e) => {
    if (e.target === tokensDialog) tokensDialog.close();
  });

  const springOrb = $('#spring-orb');
  let orbFar = false;
  $('#spring-test-btn').addEventListener('click', () => {
    orbFar = !orbFar;
    const trackWidth = springOrb.parentElement.clientWidth - 32;
    springOrb.style.transform = `translate(${orbFar ? trackWidth : 0}px, -50%)`;
  });
})();
