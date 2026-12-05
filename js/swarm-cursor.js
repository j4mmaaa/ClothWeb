/* SwarmCursor - lightweight vanilla-JavaScript port for the ClothEd site.
   The supplied React Bits component uses React + WebGL2. This project is plain
   HTML/CSS/JS, so this version keeps the particle-swarm interaction without
   adding a React build system or dependencies. */
(() => {
  "use strict";
  const canvas = document.getElementById("swarmCursorCanvas");
  const host = document.getElementById("homeSwarm");
  if (!canvas || !host) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const OPTIONS = {
    count: 420, size: 2.2, spread: 86, speed: 1,
    swirl: 0.58, tail: 0.5, wander: 0.42,
    clickEffect: "burst", idle: "roam"
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer = { x: 0, y: 0, inside: false, vx: 0, vy: 0, lastX: 0, lastY: 0 };
  let width = 1, height = 1, dpr = 1, raf = 0, lastTime = 0, elapsed = 0;
  let burst = 2, intro = 0;
  const particles = [];
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function palette() {
    const dark = document.body.classList.contains("dark");
    return {
      base: dark ? "rgba(238,244,232," : "rgba(31,48,34,",
      accent: dark ? "rgba(191,218,167," : "rgba(112,145,91,"
    };
  }
  function resize() {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!particles.length) {
      for (let i = 0; i < OPTIONS.count; i++) {
        const a = rand(0, Math.PI * 2), r = rand(0, Math.hypot(width, height) * .55);
        particles.push({
          x: width / 2 + Math.cos(a) * r, y: height / 2 + Math.sin(a) * r,
          vx: 0, vy: 0, phase: rand(0, Math.PI * 2), depth: rand(.45, 1.25),
          size: rand(.65, 1.4), tint: Math.random() < .12
        });
      }
    } else {
      particles.forEach(p => { p.x = clamp(p.x, 0, width); p.y = clamp(p.y, 0, height); });
    }
  }
  function localPoint(e) {
    const r = host.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  window.addEventListener("pointermove", e => {
    const p = localPoint(e);
    pointer.inside = p.x >= 0 && p.y >= 0 && p.x <= width && p.y <= height;
    if (pointer.inside) {
      pointer.vx = p.x - pointer.lastX; pointer.vy = p.y - pointer.lastY;
      pointer.x = p.x; pointer.y = p.y;
    }
    pointer.lastX = p.x; pointer.lastY = p.y;
  }, { passive: true });
  host.addEventListener("pointerleave", () => { pointer.inside = false; });
  host.addEventListener("pointerdown", e => {
    if (OPTIONS.clickEffect === "none" || reducedMotion) return;
    const p = localPoint(e);
    pointer.x = p.x; pointer.y = p.y; burst = 0;
    particles.forEach(q => {
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      if (d < OPTIONS.spread * 2.2) {
        const force = (1 - d / (OPTIONS.spread * 2.2)) * 470;
        q.vx += dx / d * force; q.vy += dy / d * force;
      }
    });
  });
  function draw(now) {
    raf = 0;
    const dt = lastTime ? clamp((now - lastTime) / 1000, .001, .033) : 1 / 60;
    lastTime = now; elapsed += dt;
    if (intro < 1) intro = Math.min(1, intro + dt / 1.25);
    burst += dt;
    ctx.clearRect(0, 0, width, height);
    const colors = palette();
    const anchorX = pointer.inside ? pointer.x : width * (.5 + .27 * Math.sin(elapsed * .2));
    const anchorY = pointer.inside ? pointer.y : height * (.5 + .2 * Math.sin(elapsed * .29 + .8));
    const presence = pointer.inside || OPTIONS.idle !== "hide" ? 1 : 0;
    const radius = OPTIONS.spread;
    for (const p of particles) {
      const dx = anchorX - p.x, dy = anchorY - p.y;
      const dist = Math.hypot(dx, dy) + .001;
      const influence = Math.exp(-(dist * dist) / (radius * radius * 1.6));
      const swirl = OPTIONS.swirl * influence * (pointer.inside ? 115 : 42);
      const drift = OPTIONS.wander * (Math.sin(elapsed * 1.4 + p.phase) * 13);
      const pull = Math.max(0, dist - radius) * .48 + 9;
      p.vx += (dx / dist * pull - dy / dist * swirl + drift - p.vx * 3.4) * dt * OPTIONS.speed;
      p.vy += (dy / dist * pull + dx / dist * swirl + Math.cos(elapsed + p.phase) * 8 - p.vy * 3.4) * dt * OPTIONS.speed;
      p.x += p.vx * dt * 5; p.y += p.vy * dt * 5;
      if (p.x < 2 || p.x > width - 2) p.vx *= -.65;
      if (p.y < 2 || p.y > height - 2) p.vy *= -.65;
      const velocity = Math.hypot(p.vx, p.vy);
      const length = 1 + Math.min(velocity * OPTIONS.tail * .13, 9);
      const alpha = (.32 + .55 * influence) * intro * presence;
      ctx.strokeStyle = (p.tint || (burst < .42 && influence > .1) ? colors.accent : colors.base) + alpha + ")";
      ctx.lineWidth = OPTIONS.size * p.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - (p.vx / (velocity || 1)) * length, p.y - (p.vy / (velocity || 1)) * length);
      ctx.stroke();
    }
    if (!reducedMotion) raf = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  if (reducedMotion) { intro = 1; draw(0); }
  else raf = requestAnimationFrame(draw);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!reducedMotion && !raf) { lastTime = 0; raf = requestAnimationFrame(draw); }
  });
  window.addEventListener("beforeunload", () => { observer.disconnect(); cancelAnimationFrame(raf); });
})();
