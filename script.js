/* HANSX — Vanilla JS interactions. Edit CONFIG values below to personalize. */
(() => {
  'use strict';

  const CONFIG = {
    // Replace with your own portrait at assets/profile.jpg.
    profileImage: 'assets/profile.jpg',
    // Use only verified numbers; set these to your real totals.
    stats: { projects: 0, experiments: 0, technologies: 0 },
    roles: ['CREATIVE DEVELOPER.', 'DIGITAL CREATOR.', 'WEB DESIGNER.', 'DIGITAL INNOVATOR.'],
    particleGap: window.matchMedia('(max-width: 700px)').matches ? 7 : 5
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // Preloader
  const preloader = $('#preloader');
  const loaderProgress = $('#loaderProgress');
  const loaderPercent = $('#loaderPercent');
  let progress = 0;
  const loaderTimer = window.setInterval(() => {
    progress = Math.min(100, progress + Math.ceil(Math.random() * 13));
    if (loaderProgress) loaderProgress.style.width = `${progress}%`;
    if (loaderPercent) loaderPercent.textContent = `${String(progress).padStart(2, '0')}%`;
    if (progress >= 100) {
      clearInterval(loaderTimer);
      window.setTimeout(() => preloader?.classList.add('done'), 250);
      document.body.classList.remove('loading');
    }
  }, 75);
  document.body.classList.add('loading');
  window.addEventListener('load', () => {
    progress = 100;
    if (loaderProgress) loaderProgress.style.width = '100%';
    if (loaderPercent) loaderPercent.textContent = '100%';
    window.setTimeout(() => {
      preloader?.classList.add('done');
      document.body.classList.remove('loading');
    }, 350);
  }, { once: true });

  // Current year
  $('#year').textContent = new Date().getFullYear();

  // Theme switch, persisted locally
  const themeToggle = $('#themeToggle');
  const themeIcon = $('#themeIcon');
  const savedTheme = localStorage.getItem('hansx-theme');
  if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';
  const syncThemeIcon = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    themeIcon.textContent = dark ? '☼' : '◐';
    themeToggle?.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  syncThemeIcon();
  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (next === 'dark') document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    localStorage.setItem('hansx-theme', next);
    syncThemeIcon();
  });

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const navLinks = $('#navLinks');
  menuToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });
  $$('.nav-links a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Split-flap headline: each character flips in with a staggered mechanical cadence.
  const flapText = $('#flapText');
  let roleIndex = 0;
  function renderFlap(word) {
    if (!flapText) return;
    flapText.replaceChildren();
    [...word].forEach((char, index) => {
      const span = document.createElement('span');
      span.className = 'flap-char';
      span.textContent = char === ' ' ? '\u00a0' : char;
      span.style.animationDelay = `${index * 28}ms`;
      flapText.append(span);
    });
  }
  renderFlap(CONFIG.roles[0]);
  if (!reduceMotion) window.setInterval(() => {
    roleIndex = (roleIndex + 1) % CONFIG.roles.length;
    renderFlap(CONFIG.roles[roleIndex]);
  }, 3200);

  // Canvas particle portrait. Uses assets/profile.jpg when available; otherwise draws a custom abstract portrait.
  class ParticlePortrait {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas?.getContext('2d', { alpha: true });
      if (!this.ctx) return;
      this.gap = options.gap || CONFIG.particleGap;
      this.particles = [];
      this.pointer = { x: -1000, y: -1000, active: false };
      this.scatterUntil = 0;
      this.width = 0;
      this.height = 0;
      this.image = new Image();
      this.image.onload = () => this.buildFromImage();
      this.image.onerror = () => this.buildPlaceholder();
      this.image.src = CONFIG.profileImage;
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
      canvas.addEventListener('pointermove', e => this.onPointerMove(e));
      canvas.addEventListener('pointerleave', () => { this.pointer.active = false; });
      canvas.addEventListener('click', () => this.scatter());
      this.resize();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      this.width = rect.width; this.height = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.sourceCanvas) this.buildParticles();
    }
    buildPlaceholder() {
      const w = 320, h = 380;
      const off = document.createElement('canvas');
      off.width = w; off.height = h;
      const c = off.getContext('2d');
      c.fillStyle = '#FFE500'; c.fillRect(0, 0, w, h);
      // Graphic portrait silhouette: head, neck, shoulders, facial features.
      c.fillStyle = '#111';
      c.beginPath(); c.ellipse(160, 138, 82, 104, 0, 0, Math.PI * 2); c.fill();
      c.fillRect(122, 215, 76, 65);
      c.beginPath(); c.moveTo(48, 380); c.quadraticCurveTo(55, 276, 130, 260); c.lineTo(190, 260); c.quadraticCurveTo(265, 276, 272, 380); c.fill();
      c.fillStyle = '#FF70B8';
      c.beginPath(); c.ellipse(160, 153, 64, 82, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111';
      c.fillRect(119, 143, 24, 7); c.fillRect(177, 143, 24, 7);
      c.fillRect(150, 185, 20, 4);
      c.fillStyle = '#5878FF'; c.fillRect(70, 292, 180, 88);
      c.fillStyle = '#111'; c.font = 'bold 24px sans-serif'; c.fillText('HANSX', 115, 340);
      this.sourceCanvas = off;
      this.buildParticles();
    }
    buildFromImage() {
      const off = document.createElement('canvas');
      off.width = 320; off.height = 380;
      const c = off.getContext('2d');
      const scale = Math.max(320 / this.image.width, 380 / this.image.height);
      const sw = this.image.width * scale, sh = this.image.height * scale;
      c.drawImage(this.image, (320 - sw) / 2, (380 - sh) / 2, sw, sh);
      this.sourceCanvas = off;
      this.buildParticles();
    }
    buildParticles() {
      if (!this.sourceCanvas || !this.width || !this.height) return;
      const source = this.sourceCanvas.getContext('2d').getImageData(0, 0, 320, 380).data;
      const scale = Math.min(this.width / 320, this.height / 380);
      const offsetX = (this.width - 320 * scale) / 2;
      const offsetY = (this.height - 380 * scale) / 2;
      this.particles = [];
      for (let y = 0; y < 380; y += this.gap) {
        for (let x = 0; x < 320; x += this.gap) {
          const i = (y * 320 + x) * 4;
          if (source[i + 3] < 30) continue;
          const color = `rgb(${source[i]},${source[i + 1]},${source[i + 2]})`;
          const tx = offsetX + x * scale, ty = offsetY + y * scale;
          this.particles.push({
            x: tx + (Math.random() - .5) * 18, y: ty + (Math.random() - .5) * 18,
            tx, ty, ox: tx, oy: ty, vx: 0, vy: 0, color,
            size: Math.max(1.1, this.gap * scale * .56), depth: Math.random()
          });
        }
      }
    }
    onPointerMove(event) {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = event.clientX - rect.left;
      this.pointer.y = event.clientY - rect.top;
      this.pointer.active = true;
    }
    scatter() {
      this.scatterUntil = performance.now() + 1100;
      this.particles.forEach(p => {
        const angle = Math.random() * Math.PI * 2;
        const force = 3 + Math.random() * 7;
        p.vx += Math.cos(angle) * force;
        p.vy += Math.sin(angle) * force;
      });
    }
    draw(now) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      const scattering = now < this.scatterUntil;
      for (const p of this.particles) {
        let ax = (p.tx - p.x) * .035, ay = (p.ty - p.y) * .035;
        if (this.pointer.active) {
          const dx = p.x - this.pointer.x, dy = p.y - this.pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 85 && dist > 0) {
            const force = (85 - dist) / 85 * 2.8;
            ax += dx / dist * force; ay += dy / dist * force;
          }
        }
        if (scattering) {
          const dx = p.x - this.width / 2, dy = p.y - this.height / 2;
          const dist = Math.max(1, Math.hypot(dx, dy));
          ax += dx / dist * 1.3; ay += dy / dist * 1.3;
        }
        p.vx = (p.vx + ax) * .82;
        p.vy = (p.vy + ay) * .82;
        p.x += p.vx; p.y += p.vy;
        const pulse = 1 + Math.sin(now * .0018 + p.depth * 8) * .12;
        ctx.globalAlpha = .72 + p.depth * .28;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size * pulse, p.size * pulse);
      }
      ctx.globalAlpha = 1;
    }
  }

  const portraits = [new ParticlePortrait($('#particleCanvas')), new ParticlePortrait($('#aboutCanvas'), { gap: 6 })].filter(p => p.ctx);
  let animationFrame = 0;
  function animatePortraits(now) {
    portraits.forEach(p => p.draw(now));
    animationFrame = requestAnimationFrame(animatePortraits);
  }
  if (!reduceMotion) animationFrame = requestAnimationFrame(animatePortraits);
  else portraits.forEach(p => p.draw(0));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animationFrame);
    else if (!reduceMotion) animationFrame = requestAnimationFrame(animatePortraits);
  });

  // Magnetic movement uses lerp and is disabled on touch and reduced-motion devices.
  if (!isTouch && !reduceMotion) {
    const magnets = $$('.magnetic');
    magnets.forEach(el => {
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const strength = el.classList.contains('nav-link') ? 8 : 13;
      const move = () => {
        x += (tx - x) * .16; y += (ty - y) * .16;
        el.style.translate = `${x}px ${y}px`;
        if (Math.abs(tx - x) + Math.abs(ty - y) > .1) raf = requestAnimationFrame(move);
        else raf = 0;
      };
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - r.left - r.width / 2) / r.width * strength;
        ty = (e.clientY - r.top - r.height / 2) / r.height * strength;
        if (!raf) raf = requestAnimationFrame(move);
      });
      el.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(move); });
    });
  }

  // Custom cursor and project VIEW state
  if (!isTouch) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
    function cursorLoop() {
      rx += (mx - rx) * .22; ry += (my - ry) * .22;
      if (dot) dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      if (ring) ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(cursorLoop);
    }
    if (!reduceMotion) requestAnimationFrame(cursorLoop);
    $$('a,button,.project-card').forEach(el => {
      el.addEventListener('pointerenter', () => ring?.classList.add('hover'));
      el.addEventListener('pointerleave', () => ring?.classList.remove('hover'));
    });
  }

  // Exploded 3D view: scroll progress assembles the separated elements; pointer adds parallax.
  const stage = $('#universeStage');
  const explodeItems = $$('.explode-item');
  if (stage && !reduceMotion) {
    let pointerX = 0, pointerY = 0;
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      pointerX = (e.clientX - r.left) / r.width - .5;
      pointerY = (e.clientY - r.top) / r.height - .5;
    });
    stage.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; });
    const updateExploded = () => {
      const rect = stage.getBoundingClientRect();
      const visible = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      const assemble = Math.max(0, Math.min(1, (visible - .05) * 1.7));
      explodeItems.forEach((el, i) => {
        const depth = Number(el.dataset.depth || 1);
        const spread = (1 - assemble) * depth * 32;
        const px = pointerX * depth * 20, py = pointerY * depth * 20;
        el.style.translate = `${px}px ${py}px`;
        el.style.filter = `drop-shadow(0 ${Math.max(0, depth * (1 - assemble) * 3)}px 0 rgba(0,0,0,.12))`;
        el.style.setProperty('--explode-spread', `${spread}px`);
      });
      requestAnimationFrame(updateExploded);
    };
    // Keep the animation lightweight and pause when the section is outside the viewport.
    let stageVisible = false;
    const stageObserver = new IntersectionObserver(entries => { stageVisible = entries[0].isIntersecting; });
    stageObserver.observe(stage);
    const stageLoop = () => {
      if (stageVisible) updateExplodedOnce();
      requestAnimationFrame(stageLoop);
    };
    function updateExplodedOnce() {
      const rect = stage.getBoundingClientRect();
      const visible = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      const assemble = Math.max(0, Math.min(1, (visible - .05) * 1.7));
      explodeItems.forEach(el => {
        const depth = Number(el.dataset.depth || 1);
        const spread = (1 - assemble) * depth * 25;
        el.style.translate = `${pointerX * depth * 17}px ${pointerY * depth * 17}px`;
        el.style.transform += '';
        el.style.setProperty('--depth-spread', `${spread}px`);
      });
    }
    requestAnimationFrame(stageLoop);
  }

  // Reveal-on-scroll
  const revealTargets = $$('.section-heading, .about-photo-card, .about-content, .skill-card, .project-card, .contact-card');
  revealTargets.forEach(el => el.classList.add('reveal'));
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealTargets.forEach(el => revealObserver.observe(el));

  // Stats count-up, deliberately default to zero until real values are entered.
  const statValues = [CONFIG.stats.projects, CONFIG.stats.experiments, CONFIG.stats.technologies];
  const statNodes = $$('[data-count]');
  const statsObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) return;
    statNodes.forEach((node, i) => {
      const target = Math.max(0, Number(statValues[i]) || 0);
      const start = performance.now(), duration = 900;
      const count = now => {
        const t = Math.min(1, (now - start) / duration);
        node.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3)))).padStart(2, '0');
        if (t < 1) requestAnimationFrame(count);
      };
      requestAnimationFrame(count);
    });
    statsObserver.disconnect();
  }, { threshold: .4 });
  if (statNodes.length) statsObserver.observe(statNodes[0].parentElement.parentElement);

  // Scroll progress + back to top
  const progressBar = $('#progressBar'), backTop = $('#backTop');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const percent = max > 0 ? (scrollY / max) * 100 : 0;
    if (progressBar) progressBar.style.width = `${percent}%`;
    backTop?.classList.toggle('show', scrollY > 550);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // Easter egg: type H A N S X in sequence.
  let keyBuffer = '';
  const eggToast = $('#eggToast');
  let eggTimeout;
  document.addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-5);
    if (keyBuffer === 'HANSX') {
      document.body.classList.toggle('chaos-mode');
      eggToast?.classList.add('show');
      clearTimeout(eggTimeout);
      eggTimeout = setTimeout(() => eggToast?.classList.remove('show'), 2200);
      keyBuffer = '';
    }
  });

  // Optional Web Audio click tick. Muted by default; no audio plays until user opts in.
  let soundEnabled = false, audioContext = null;
  const soundToggle = $('#soundToggle');
  soundToggle?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.querySelector('small').textContent = soundEnabled ? 'ON' : 'OFF';
    soundToggle.setAttribute('aria-label', soundEnabled ? 'Mute interface sounds' : 'Enable interface sounds');
    if (soundEnabled && !audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioContext = new AudioCtx();
    }
  });
  document.addEventListener('click', e => {
    if (!soundEnabled || !audioContext || !e.target.closest('a,button')) return;
    if (audioContext.state === 'suspended') audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = 620;
    gain.gain.setValueAtTime(.025, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .045);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + .05);
  });

  // Tiny visual chaos mode, independent from core layout.
  const chaosStyle = document.createElement('style');
  chaosStyle.textContent = `body.chaos-mode .hero-name{animation:chaosWiggle .35s infinite alternate}body.chaos-mode .skill-card:nth-child(odd){transform:rotate(2deg)}body.chaos-mode .skill-card:nth-child(even){transform:rotate(-2deg)}@keyframes chaosWiggle{to{transform:rotate(-2deg) scale(1.02)}}`;
  document.head.append(chaosStyle);

  // Optional portrait file note: keep the fallback illustration if no profile photo exists.
  // The profile photo is expected at assets/profile.jpg; no remote image dependencies are required.
})();