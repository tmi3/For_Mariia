import { useEffect, useRef } from 'react';
import { BURST_EVENT_NAME } from '../utils/burst';
import type { BurstEventDetail, BurstVariant } from '../utils/burst';

interface FloatingItem {
  x: number;
  y: number;
  phase: number;
  speed: number;
  size: number;
  drift: number;
  glyph: '♥' | '✦';
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  gravity: number;
  drag: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  kind: 'heart' | 'spark' | 'confetti';
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

interface HeartSkyCanvasProps {
  isParty: boolean;
}

const PALETTE = ['#ff3b52', '#ffb3bd', '#ffd36b', '#fff2f2', '#ff6b7d'];
const CONFETTI_COLORS = ['#ff3b52', '#ffd36b', '#ffb3bd', '#fff2f2', '#ff5e78'];

function pickColor(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}

function createFloatingItems(count: number): FloatingItem[] {
  return Array.from({ length: count }, (_, idx) => {
    const isSparkle = idx % 3 === 0;
    const depth = 0.4 + Math.random() * 1.1;
    return {
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: (isSparkle ? 0.008 : 0.016) * depth,
      size: isSparkle ? 8 + Math.random() * 10 : 10 + depth * 12,
      drift: (isSparkle ? 8 : 16) * depth,
      glyph: isSparkle ? '✦' : '♥',
      color: isSparkle ? '#ffd36b' : '#ffb3bd',
    };
  });
}

export function HeartSkyCanvas({ isParty }: HeartSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const partyRef = useRef(isParty);

  useEffect(() => {
    partyRef.current = isParty;
  }, [isParty]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const reducedMotionQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let calm = reducedMotionQuery?.matches ?? false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: BurstParticle[] = [];
    let rockets: Rocket[] = [];
    let rings: ShockwaveRing[] = [];
    const floatingItems = createFloatingItems(72);
    let rafId = 0;
    let lastTrailTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addRing = (x: number, y: number, maxRadius: number, color: string) => {
      rings.push({ x, y, radius: 10, maxRadius, life: 1, color });
    };

    const spawnHeartFirework = (x: number, y: number, scale = 1) => {
      const primaryColor = pickColor(PALETTE);
      const count = 36;
      for (let k = 0; k < count; k += 1) {
        const t = (k / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        const jitter = 0.92 + Math.random() * 0.16;
        particles.push({
          x,
          y,
          vx: hx * 0.18 * scale * jitter,
          vy: hy * 0.18 * scale * jitter,
          life: 1,
          decay: 0.011 + Math.random() * 0.005,
          gravity: 0.025,
          drag: 0.985,
          size: 11 + Math.random() * 5,
          rotation: 0,
          vRot: 0,
          color: k % 4 === 0 ? '#ffd36b' : primaryColor,
          kind: k % 5 === 0 ? 'spark' : 'heart',
        });
      }
      addRing(x, y, 86 * scale, primaryColor);
    };

    const spawnRadialFirework = (x: number, y: number, count = 34) => {
      const color = pickColor(PALETTE);
      for (let k = 0; k < count; k += 1) {
        const angle = (k / count) * Math.PI * 2 + Math.random() * 0.1;
        const speed = 1.6 + Math.random() * 3.1;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.013 + Math.random() * 0.006,
          gravity: 0.032,
          drag: 0.982,
          size: 10 + Math.random() * 6,
          rotation: 0,
          vRot: 0,
          color: k % 3 === 0 ? '#ffd36b' : color,
          kind: k % 2 === 0 ? 'heart' : 'spark',
        });
      }
      addRing(x, y, 76, color);
    };

    const spawnConfettiBurst = (x: number, y: number, count = 28) => {
      for (let k = 0; k < count; k += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 4.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          life: 1,
          decay: 0.009 + Math.random() * 0.004,
          gravity: 0.08,
          drag: 0.978,
          size: 7 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.24,
          color: pickColor(CONFETTI_COLORS),
          kind: 'confetti',
        });
      }
    };

    const triggerVariantBurst = (x: number, y: number, variant: BurstVariant) => {
      if (calm) {
        return;
      }

      if (variant === 'gift') {
        spawnHeartFirework(x, y, 1.15);
        spawnConfettiBurst(x, y, 30);
        return;
      }

      if (variant === 'wish') {
        spawnRadialFirework(x, y, 24);
        spawnConfettiBurst(x, y, 14);
        return;
      }

      if (variant === 'heartComplete') {
        spawnHeartFirework(x, y, 1.35);
        spawnConfettiBurst(x, y, 34);
        addRing(x, y, 150, '#ffd36b');
        return;
      }

      if (variant === 'finale') {
        spawnHeartFirework(width * 0.26, height * 0.28, 1.1);
        spawnHeartFirework(width * 0.74, height * 0.26, 1.15);
        spawnHeartFirework(width * 0.5, height * 0.34, 1.25);
        spawnConfettiBurst(width * 0.5, height * 0.3, 45);
        return;
      }

      if (variant === 'spark') {
        particles.push({
          x: x + (Math.random() - 0.5) * 50,
          y: y + (Math.random() - 0.5) * 30,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -1.6 - Math.random() * 2,
          life: 0.9,
          decay: 0.022,
          gravity: -0.01,
          drag: 0.99,
          size: 11 + Math.random() * 5,
          rotation: 0,
          vRot: 0,
          color: Math.random() > 0.4 ? '#ff6b7d' : '#ffd36b',
          kind: Math.random() > 0.4 ? 'heart' : 'spark',
        });
        return;
      }

      if (partyRef.current) {
        if (Math.random() > 0.45) {
          spawnHeartFirework(x, y, 0.95);
        } else {
          spawnRadialFirework(x, y, 28);
        }
        return;
      }

      for (let k = 0; k < 14; k += 1) {
        particles.push({
          x,
          y,
          vx: Math.random() * 4.4 - 2.2,
          vy: -Math.random() * 3.4 - 0.4,
          life: 0.9,
          decay: 0.018,
          gravity: 0.045,
          drag: 0.985,
          size: 11 + Math.random() * 4,
          rotation: 0,
          vRot: 0,
          color: k % 4 === 0 ? '#ffd36b' : '#ff6b7d',
          kind: k % 4 === 0 ? 'spark' : 'heart',
        });
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      triggerVariantBurst(event.clientX, event.clientY, 'tap');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (calm) {
        return;
      }
      const now = performance.now();
      if (now - lastTrailTime < 55) {
        return;
      }
      lastTrailTime = now;

      particles.push({
        x: event.clientX,
        y: event.clientY,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.6 - Math.random() * 0.9,
        life: 0.55,
        decay: 0.025,
        gravity: 0.015,
        drag: 0.98,
        size: 8 + Math.random() * 4,
        rotation: 0,
        vRot: 0,
        color: Math.random() > 0.5 ? '#ffd36b' : '#ffb3bd',
        kind: Math.random() > 0.4 ? 'spark' : 'heart',
      });
    };

    const handleBurstEvent = (event: Event) => {
      const customEvent = event as CustomEvent<BurstEventDetail>;
      if (!customEvent.detail) {
        return;
      }
      triggerVariantBurst(
        customEvent.detail.x,
        customEvent.detail.y,
        customEvent.detail.variant
      );
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      calm = event.matches;
      if (calm) {
        particles = [];
        rockets = [];
        rings = [];
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Layered ambient hearts & sparkles
      for (const item of floatingItems) {
        const pulse = Math.sin(time / 680 + item.phase);
        const alpha = calm
          ? item.glyph === '✦'
            ? 0.28
            : 0.36
          : item.glyph === '✦'
            ? 0.18 + 0.34 * Math.abs(pulse)
            : 0.24 + 0.28 * pulse;
        const px =
          item.x * width + (calm ? 0 : Math.sin(time / 920 + item.phase) * item.drift);
        const py = calm
          ? item.y * height
          : (((item.y * height - time * item.speed) % height) + height) % height;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = item.color;
        ctx.font = `${item.size}px serif`;
        ctx.fillText(item.glyph, px, py);
      }

      // Launch rising fireworks during the 2027 finale
      if (partyRef.current && !calm && Math.random() < 0.042 && rockets.length < 4) {
        rockets.push({
          x: width * (0.12 + Math.random() * 0.76),
          y: height + 10,
          targetY: height * (0.14 + Math.random() * 0.36),
          vy: -(6.5 + Math.random() * 2.8),
          color: pickColor(PALETTE),
        });
      }

      // Update rockets & trails
      const nextRockets: Rocket[] = [];
      for (const rocket of rockets) {
        rocket.y += rocket.vy;
        rocket.vy *= 0.992;

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = rocket.color;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.6, 0, Math.PI * 2);
        ctx.fill();

        if (Math.random() < 0.7) {
          particles.push({
            x: rocket.x,
            y: rocket.y + 4,
            vx: (Math.random() - 0.5) * 0.6,
            vy: 0.8 + Math.random() * 0.6,
            life: 0.45,
            decay: 0.04,
            gravity: 0.02,
            drag: 0.96,
            size: 7,
            rotation: 0,
            vRot: 0,
            color: '#ffd36b',
            kind: 'spark',
          });
        }

        if (rocket.y <= rocket.targetY || rocket.vy > -1.2) {
          if (Math.random() > 0.38) {
            spawnHeartFirework(rocket.x, rocket.y, 0.85 + Math.random() * 0.35);
          } else {
            spawnRadialFirework(rocket.x, rocket.y, 32);
          }
        } else {
          nextRockets.push(rocket);
        }
      }
      rockets = nextRockets;

      // Occasional gentle drifting confetti in finale
      if (partyRef.current && !calm && Math.random() < 0.14) {
        particles.push({
          x: Math.random() * width,
          y: -12,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 1.4 + Math.random() * 1.8,
          life: 1,
          decay: 0.004,
          gravity: 0.012,
          drag: 0.998,
          size: 7 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.12,
          color: pickColor(CONFETTI_COLORS),
          kind: 'confetti',
        });
      }

      // Shockwave rings
      const nextRings: ShockwaveRing[] = [];
      for (const ring of rings) {
        ring.radius += (ring.maxRadius - ring.radius) * 0.11;
        ring.life -= 0.032;
        if (ring.life > 0) {
          ctx.globalAlpha = Math.max(0, ring.life * 0.55);
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
          ctx.stroke();
          nextRings.push(ring);
        }
      }
      rings = nextRings;

      // Keep particle budget smooth on mobile GPUs
      if (particles.length > 520) {
        particles = particles.slice(particles.length - 520);
      }

      const nextParticles: BurstParticle[] = [];
      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.life -= p.decay;

        if (p.life > 0 && p.y < height + 40) {
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          if (p.kind === 'confetti') {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            ctx.restore();
          } else {
            ctx.font = `${p.size}px serif`;
            ctx.fillText(p.kind === 'spark' ? '✦' : '♥', p.x, p.y);
          }
          nextParticles.push(p);
        }
      }
      particles = nextParticles;
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener(BURST_EVENT_NAME, handleBurstEvent);
    reducedMotionQuery?.addEventListener('change', handleMotionChange);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener(BURST_EVENT_NAME, handleBurstEvent);
      reducedMotionQuery?.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none select-none z-0"
    />
  );
}
