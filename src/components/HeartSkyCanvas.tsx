import { useEffect, useRef } from 'react';

interface HeartStar {
  x: number;
  y: number;
  phase: number;
}

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface HeartSkyCanvasProps {
  isParty: boolean;
}

const FIREWORK_COLORS = ['#ff3b52', '#ffb3bd', '#ffd36b'];

function createStars(count: number): HeartStar[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    phase: Math.random() * 6,
  }));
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
    let particles: HeartParticle[] = [];
    const stars = createStars(60);
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawnFirework = (x: number, y: number, count: number) => {
      const color =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let k = 0; k < count; k += 1) {
        const angle = (k / count) * Math.PI * 2;
        const speed = 1 + Math.random() * 2.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
        });
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (calm) {
        return;
      }
      if (partyRef.current) {
        spawnFirework(event.clientX, event.clientY, 26);
        return;
      }
      for (let k = 0; k < 10; k += 1) {
        particles.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.random() * 4 - 2,
          vy: -Math.random() * 3,
          life: 0.85,
          color: '#ff6b7d',
        });
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      calm = event.matches;
      if (calm) {
        particles = [];
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const alpha = calm ? 0.35 : 0.25 + 0.25 * Math.sin(time / 700 + star.phase);
        const px =
          star.x * width + (calm ? 0 : Math.sin(time / 900 + star.phase) * 14);
        const py = calm
          ? star.y * height
          : (((star.y * height - time * (0.015 + star.phase * 0.006)) % height) +
              height) %
            height;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffb3bd';
        ctx.font = `${10 + star.phase * 3}px serif`;
        ctx.fillText('♥', px, py);
      }

      if (partyRef.current && !calm && Math.random() < 0.05) {
        spawnFirework(Math.random() * width, Math.random() * height * 0.6, 40);
      }

      if (particles.length > 420) {
        particles = particles.slice(particles.length - 420);
      }

      const nextParticles: HeartParticle[] = [];
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.03;
        particle.life -= 0.014;

        if (particle.life > 0) {
          ctx.globalAlpha = Math.max(0, particle.life);
          ctx.fillStyle = particle.color;
          ctx.font = '13px serif';
          ctx.fillText('♥', particle.x, particle.y);
          nextParticles.push(particle);
        }
      }
      particles = nextParticles;
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown);
    reducedMotionQuery?.addEventListener('change', handleMotionChange);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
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
