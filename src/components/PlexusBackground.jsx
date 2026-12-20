import { useEffect, useRef } from 'react';
import './PlexusBackground.css';

// Tuning. Distances are in CSS pixels, speeds in CSS pixels per second, and
// the alpha values are the knobs for how strongly the network shows.
const AREA_PER_PARTICLE = 13000;
const MIN_PARTICLES = 22;
const MAX_PARTICLES = 320;
const LINK_DISTANCE = 150;
const POINTER_DISTANCE = 180;
const MIN_SPEED = 6;
const MAX_SPEED = 20;
const MIN_RADIUS = 1.2;
const MAX_RADIUS = 2.8;
const EDGE_MARGIN = 24; // particles drift this far off-screen before turning back
const DOT_ALPHA = 0.6;
const LINK_ALPHA = 0.26;
const POINTER_LINK_ALPHA = 0.38;
const POINTER_DOT_ALPHA = 0.45;
const POINTER_DOT_RADIUS = 3;
const MAX_PIXEL_RATIO = 2;
const MAX_CANVAS_PIXELS = 8_000_000; // keeps very large retina screens affordable
const IDLE_FRAME_INTERVAL = 1000 / 30; // the drift is slow enough that 30fps reads as smooth
const ACTIVE_FRAME_INTERVAL = 1000 / 60; // used while the cursor is moving, so its links keep up
const ACTIVE_WINDOW = 1500; // how long after the last cursor movement to stay at the faster rate
const FALLBACK_COLOR = '#7d7d7d';

const random = (min, max) => min + Math.random() * (max - min);

const createParticle = (width, height) => {
  const angle = random(0, Math.PI * 2);
  const speed = random(MIN_SPEED, MAX_SPEED);

  return {
    x: random(-EDGE_MARGIN, width + EDGE_MARGIN),
    y: random(-EDGE_MARGIN, height + EDGE_MARGIN),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: random(MIN_RADIUS, MAX_RADIUS),
    alpha: random(0.55, 1),
  };
};

// The colour lives in CSS (--plexus-color) with the rest of the palette.
const readColor = (element) =>
  getComputedStyle(element).getPropertyValue('--plexus-color').trim() || FALLBACK_COLOR;

const PlexusBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const color = readColor(canvas);
    const pointer = { x: 0, y: 0, active: false, strength: 0, movedAt: -Infinity };

    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let lastTime = 0;

    const drawLink = (fromX, fromY, toX, toY, alpha) => {
      context.globalAlpha = alpha;
      context.beginPath();
      context.moveTo(fromX, fromY);
      context.lineTo(toX, toY);
      context.stroke();
    };

    const drawDot = (x, y, radius, alpha) => {
      context.globalAlpha = alpha;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineWidth = 1;

      for (let i = 0; i < particles.length; i += 1) {
        const a = particles[i];

        // Links fade out with distance, so they never pop in or out.
        for (let j = i + 1; j < particles.length; j += 1) {
          const b = particles[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance < LINK_DISTANCE) {
            drawLink(a.x, a.y, b.x, b.y, LINK_ALPHA * (1 - distance / LINK_DISTANCE));
          }
        }

        if (pointer.strength > 0.01) {
          const distance = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (distance < POINTER_DISTANCE) {
            const alpha = POINTER_LINK_ALPHA * pointer.strength * (1 - distance / POINTER_DISTANCE);
            drawLink(a.x, a.y, pointer.x, pointer.y, alpha);
          }
        }
      }

      for (const particle of particles) {
        drawDot(particle.x, particle.y, particle.radius, DOT_ALPHA * particle.alpha);
      }

      if (pointer.strength > 0.01) {
        drawDot(pointer.x, pointer.y, POINTER_DOT_RADIUS, POINTER_DOT_ALPHA * pointer.strength);
      }

      context.globalAlpha = 1;
    };

    const update = (seconds) => {
      for (const particle of particles) {
        particle.x += particle.vx * seconds;
        particle.y += particle.vy * seconds;

        if (particle.x < -EDGE_MARGIN) particle.vx = Math.abs(particle.vx);
        else if (particle.x > width + EDGE_MARGIN) particle.vx = -Math.abs(particle.vx);

        if (particle.y < -EDGE_MARGIN) particle.vy = Math.abs(particle.vy);
        else if (particle.y > height + EDGE_MARGIN) particle.vy = -Math.abs(particle.vy);
      }

      // Ease the cursor's influence in and out instead of switching it.
      const target = pointer.active ? 1 : 0;
      pointer.strength += (target - pointer.strength) * Math.min(1, seconds * 6);
    };

    const tick = (time) => {
      frame = requestAnimationFrame(tick);

      // Skip frames the animation doesn't need: it idles at 30fps and only
      // steps up while the cursor is moving. The 1ms slack absorbs timer jitter.
      const interval =
        time - pointer.movedAt < ACTIVE_WINDOW ? ACTIVE_FRAME_INTERVAL : IDLE_FRAME_INTERVAL;
      const elapsed = time - lastTime;
      if (elapsed < interval - 1) return;
      lastTime = time;

      // Cap the step so returning to a background tab doesn't fling particles.
      update(Math.min(elapsed, 50) / 1000);
      draw();
    };

    const start = () => {
      cancelAnimationFrame(frame);

      if (reducedMotion.matches) {
        // Honour "reduce motion": show the network, but keep it still.
        pointer.active = false;
        pointer.strength = 0;
        draw();
      } else {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const nextWidth = canvas.clientWidth;
      const nextHeight = canvas.clientHeight;
      if (!nextWidth || !nextHeight) return;

      // Stretch the existing network to the new size so it stays evenly spread.
      if (width && height) {
        for (const particle of particles) {
          particle.x *= nextWidth / width;
          particle.y *= nextHeight / height;
        }
      }
      width = nextWidth;
      height = nextHeight;

      const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        MAX_PIXEL_RATIO,
        Math.sqrt(MAX_CANVAS_PIXELS / (width * height)),
      );
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      // Keep density constant: add or drop particles to suit the new area.
      const count = Math.min(
        MAX_PARTICLES,
        Math.max(MIN_PARTICLES, Math.round((width * height) / AREA_PER_PARTICLE)),
      );
      while (particles.length < count) particles.push(createParticle(width, height));
      particles = particles.slice(0, count);

      // Resizing clears the canvas; repaint now rather than waiting a frame.
      draw();
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      pointer.movedAt = performance.now();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    start();

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    reducedMotion.addEventListener('change', start);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      reducedMotion.removeEventListener('change', start);
    };
  }, []);

  return <canvas ref={canvasRef} className="plexus" aria-hidden="true" />;
};

export default PlexusBackground;
