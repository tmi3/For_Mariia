import { useEffect, useRef, useState } from 'react';

interface TimeLeft {
  days: number;
  hours: number;
  mins: number;
  secs: number;
  totalMs: number;
}

interface Countdown2027Props {
  isActive: boolean;
  onReachedZero: () => void;
}

const TARGET_TIMESTAMP = new Date(2027, 0, 1, 0, 0, 0).getTime();

function computeTimeLeft(): TimeLeft {
  const totalMs = Math.max(0, TARGET_TIMESTAMP - Date.now());
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    mins: Math.floor(totalSeconds / 60) % 60,
    secs: totalSeconds % 60,
    totalMs,
  };
}

export function Countdown2027({ isActive, onReachedZero }: Countdown2027Props) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft());
  const triggeredRef = useRef(false);

  useEffect(() => {
    const update = () => {
      const next = computeTimeLeft();
      setTimeLeft(next);
      if (next.totalMs === 0 && isActive && !triggeredRef.current) {
        triggeredRef.current = true;
        onReachedZero();
      }
    };

    update();
    const intervalId = window.setInterval(update, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isActive, onReachedZero]);

  const units = [
    { label: 'days', value: timeLeft.days },
    { label: 'hours', value: timeLeft.hours },
    { label: 'mins', value: timeLeft.mins },
    { label: 'secs', value: timeLeft.secs },
  ];

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3"
      dir="ltr"
      aria-label="Countdown to 2027"
    >
      {units.map((unit, idx) => (
        <div
          key={unit.label}
          className={`countdown-card countdown-card-${idx} w-[74px] sm:w-[82px] rounded-2xl bg-[#6b0d1f] px-2 py-3 text-center shadow-[0_6px_24px_rgba(0,0,0,0.22)] border border-[#ffb3bd]/20`}
        >
          <b
            key={`${unit.label}-${unit.value}`}
            className="digit-tick font-display block text-[1.85rem] leading-tight text-[#fff2f2] tabular-nums"
          >
            {unit.value}
          </b>
          <span className="mt-0.5 block text-[0.82rem] text-[#ffb3bd]">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}
