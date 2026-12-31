import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { emitBurstFromElement } from '../utils/burst';

interface HoldHeartButtonProps {
  isActive: boolean;
  onComplete: () => void;
}

const HOLD_DURATION_MS = 2500;
const CIRCLE_RADIUS = 76;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export function HoldHeartButton({ isActive, onComplete }: HoldHeartButtonProps) {
  const [progress, setProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastSparkRef = useRef<number>(0);
  const completeTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearPendingAdvance = useCallback(() => {
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopAnimation();
    clearPendingAdvance();
    completedRef.current = false;
    setIsHolding(false);
    setIsDone(false);
    setProgress(0);
  }, [clearPendingAdvance, stopAnimation]);

  useEffect(() => {
    if (!isActive) {
      reset();
    }
    return () => {
      stopAnimation();
      clearPendingAdvance();
    };
  }, [isActive, reset, stopAnimation, clearPendingAdvance]);

  const startHold = useCallback(() => {
    if (completedRef.current || rafRef.current !== null) {
      return;
    }

    setIsHolding(true);
    startTimeRef.current = performance.now();
    lastSparkRef.current = 0;

    const step = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
      setProgress(pct);

      if (pct > 10 && now - lastSparkRef.current > 140) {
        lastSparkRef.current = now;
        emitBurstFromElement(buttonRef.current, 'spark');
      }

      if (pct >= 100) {
        stopAnimation();
        completedRef.current = true;
        setIsHolding(false);
        setIsDone(true);
        emitBurstFromElement(buttonRef.current, 'heartComplete');

        completeTimerRef.current = window.setTimeout(() => {
          onComplete();
        }, 1050);
        return;
      }

      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [onComplete, stopAnimation]);

  const stopHold = useCallback(() => {
    if (completedRef.current) {
      return;
    }
    stopAnimation();
    setIsHolding(false);
    setProgress(0);
  }, [stopAnimation]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    startHold();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      stopHold();
    }
  };

  const handleContextMenu = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const dashOffset = CIRCLE_CIRCUMFERENCE * (1 - progress / 100);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative grid h-[176px] w-[176px] place-items-center">
        {(isHolding || isDone) && (
          <>
            <span className="heart-ripple" aria-hidden="true" />
            <span className="heart-ripple heart-ripple-delay" aria-hidden="true" />
          </>
        )}

        <button
          ref={buttonRef}
          type="button"
          aria-label="Press and hold the heart until the circle is full"
          aria-pressed={isHolding || isDone}
          onPointerDown={handlePointerDown}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onBlur={stopHold}
          onContextMenu={handleContextMenu}
          className={`relative z-10 grid h-[176px] w-[176px] place-items-center rounded-full bg-[#6b0d1f] touch-none select-none cursor-pointer transition-transform duration-150 ${
            isHolding ? 'scale-95' : isDone ? 'scale-105' : 'hover:scale-[1.04]'
          } shadow-[0_0_30px_rgba(255,59,82,0.52)]`}
        >
          <svg
            className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
            viewBox="0 0 176 176"
            aria-hidden="true"
          >
            <circle
              cx="88"
              cy="88"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke="rgba(255, 179, 189, 0.22)"
              strokeWidth="14"
            />
            <circle
              cx="88"
              cy="88"
              r={CIRCLE_RADIUS}
              fill="none"
              stroke={isDone ? '#ffd36b' : '#ff3b52'}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span
            className={`relative z-10 text-7xl leading-none transition-transform duration-150 ${
              isHolding ? 'heart-holding' : isDone ? 'heart-celebrate' : ''
            }`}
            aria-hidden="true"
          >
            {isDone ? '💖' : '❤️'}
          </span>
        </button>
      </div>

      <p
        key={isDone ? 'done' : isHolding ? 'holding' : 'idle'}
        className="status-pop text-lg font-medium text-[#fff2f2]"
        aria-live="polite"
      >
        {isDone
          ? 'You did it! 💖'
          : isHolding
            ? `Keep holding… ${Math.round(progress)}%`
            : 'Don’t let go until the circle is full'}
      </p>
    </div>
  );
}
