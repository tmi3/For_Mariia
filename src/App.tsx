import { useCallback, useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { Countdown2027 } from './components/Countdown2027';
import { HeartSkyCanvas } from './components/HeartSkyCanvas';
import { HoldHeartButton } from './components/HoldHeartButton';
import { emitBurst, emitBurstFromElement } from './utils/burst';

interface WishItem {
  id: string;
  label: string;
  message: string;
}

const WISHES: WishItem[] = [
  {
    id: 'wish-1',
    label: 'Wish one 🌸',
    message:
      'May 2027 give you big reasons to smile and tiny ones every single day 😄',
  },
  {
    id: 'wish-2',
    label: 'Wish two 🚀',
    message: 'May every door you’ve been knocking on finally open 🚪🔑',
  },
  {
    id: 'wish-3',
    label: 'Wish three 🫶',
    message: 'And may we get many more silly memories together 📸🍕',
  },
];

const TOTAL_SCENES = 6;
const SCENE_LABELS = [
  'Surprise gift',
  'Personal note',
  'Hold the heart',
  'Three wishes',
  'Countdown to 2027',
  'Happy New Year',
];

export default function App() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [openedWishes, setOpenedWishes] = useState<Record<string, boolean>>({});

  const goToScene = useCallback((nextIndex: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_SCENES - 1, nextIndex));
    setSceneIndex(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isParty = sceneIndex === TOTAL_SCENES - 1;

  useEffect(() => {
    if (isParty) {
      emitBurst(window.innerWidth / 2, window.innerHeight * 0.35, 'finale');
    }
  }, [isParty]);

  const handleOpenGift = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      emitBurstFromElement(event.currentTarget, 'gift');
      goToScene(1);
    },
    [goToScene]
  );

  const handleReplay = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      emitBurstFromElement(event.currentTarget, 'wish');
      setOpenedWishes({});
      goToScene(0);
    },
    [goToScene]
  );

  const handleOpenWish = useCallback(
    (id: string, event: MouseEvent<HTMLButtonElement>) => {
      emitBurstFromElement(event.currentTarget, 'wish');
      setOpenedWishes((prev) => ({ ...prev, [id]: true }));
    },
    []
  );

  const handleHeartComplete = useCallback(() => {
    setSceneIndex((current) => (current === 2 ? 3 : current));
  }, []);

  const handleCountdownReached = useCallback(() => {
    setSceneIndex((current) => (current === 4 ? 5 : current));
  }, []);

  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden">
      <div
        aria-hidden="true"
        className={`ambient-aura ${isParty ? 'ambient-aura-party' : ''}`}
      />
      <HeartSkyCanvas isParty={isParty} />

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-10">
        {sceneIndex === 0 && (
          <section
            key="scene-0"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-7 text-center"
          >
            <h1 className="scene-title font-display text-[2rem] sm:text-[2.25rem] font-bold leading-[1.45] text-[#fff2f2]">
              Mariia, you’ve got a surprise 🎁
            </h1>
            <div className="scene-gift-wrap">
              <span className="scene-gift-halo" aria-hidden="true" />
              <span
                className="scene-gift-halo scene-gift-halo-delay"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={handleOpenGift}
                aria-label="Open your surprise"
                className="scene-gift relative z-10 cursor-pointer rounded-full border-0 bg-transparent p-3 text-[8.5rem] sm:text-[9rem] leading-none transition-transform duration-150 active:scale-90"
              >
                🎁
              </button>
            </div>
            <p className="text-[1.125rem] text-[#fff2f2]">
              Tap it before the year runs out ⏳
            </p>
          </section>
        )}

        {sceneIndex === 1 && (
          <section
            key="scene-1"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-5 text-center"
          >
            <h2 className="scene-title font-display text-[1.6rem] sm:text-[1.75rem] font-bold leading-[1.5] text-[#fff2f2]">
              Dear Mariia 🌷
            </h2>
            <p className="note-line text-[1.125rem] leading-[1.85] text-[#fff2f2]">
              Before everyone floods your phone, I wanted to get here first 🏃💨
            </p>
            <p className="note-line text-[1.125rem] leading-[1.85] text-[#fff2f2]">
              Thank you for the laughs, the random talks, and for making ordinary
              days feel lighter ☕✨
            </p>
            <p className="note-line text-[1.125rem] leading-[1.85] text-[#fff2f2]">
              A friend like you is rare, and I know how lucky I am 🍀
            </p>
            <button
              type="button"
              onClick={() => goToScene(2)}
              className="scene-cta cta-button mt-2 min-h-[48px] cursor-pointer rounded-full px-8 py-3 text-[1.05rem] whitespace-nowrap"
            >
              Keep going 👉
            </button>
          </section>
        )}

        {sceneIndex === 2 && (
          <section
            key="scene-2"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-6 text-center"
          >
            <h2 className="scene-title font-display text-[1.6rem] sm:text-[1.75rem] font-bold leading-[1.5] text-[#fff2f2]">
              Hold the heart 🤝
            </h2>
            <HoldHeartButton
              isActive={sceneIndex === 2}
              onComplete={handleHeartComplete}
            />
          </section>
        )}

        {sceneIndex === 3 && (
          <section
            key="scene-3"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-5 text-center"
          >
            <h2 className="scene-title font-display text-[1.6rem] sm:text-[1.75rem] font-bold leading-[1.5] text-[#fff2f2]">
              Three wishes for you 🌠
            </h2>
            <div className="flex w-full flex-col gap-3.5">
              {WISHES.map((wish, idx) => {
                const isOpen = Boolean(openedWishes[wish.id]);
                return (
                  <button
                    key={wish.id}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={(event) => handleOpenWish(wish.id, event)}
                    className={`w-full min-h-[60px] cursor-pointer rounded-[18px] border border-dashed px-5 py-4 text-[1.05rem] font-medium leading-[1.75] text-[#fff2f2] transition-all duration-150 ${
                      isOpen
                        ? 'wish-revealed bg-[#7a1125] border-[#ffb3bd]/85 shadow-[0_0_24px_rgba(255,59,82,0.34)]'
                        : `wish-card-closed wish-card-${idx + 1} bg-[#6b0d1f] border-[#ffb3bd] hover:bg-[#7a1125] hover:scale-[1.02] active:scale-[0.98]`
                    }`}
                  >
                    {isOpen ? wish.message : wish.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => goToScene(4)}
              className="scene-cta cta-button mt-2 min-h-[48px] cursor-pointer rounded-full px-8 py-3 text-[1.05rem] whitespace-nowrap"
            >
              One last thing 🎉
            </button>
          </section>
        )}

        {sceneIndex === 4 && (
          <section
            key="scene-4"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-6 text-center"
          >
            <h2 className="scene-title font-display text-[1.6rem] sm:text-[1.75rem] font-bold leading-[1.5] text-[#fff2f2]">
              Almost there… 🕛
            </h2>
            <Countdown2027
              isActive={sceneIndex === 4}
              onReachedZero={handleCountdownReached}
            />
            <button
              type="button"
              onClick={() => goToScene(5)}
              className="scene-cta cta-button mt-2 min-h-[48px] cursor-pointer rounded-full px-8 py-3 text-[1.05rem] whitespace-nowrap"
            >
              Celebrate now 🥳
            </button>
          </section>
        )}

        {sceneIndex === 5 && (
          <section
            key="scene-5"
            className="scene-stage flex w-full max-w-[460px] flex-col items-center justify-center gap-5 text-center"
          >
            <div className="relative inline-flex items-center justify-center px-6">
              <span
                aria-hidden="true"
                className="sparkle-accent absolute -left-2 -top-2 text-2xl text-[#ffd36b]"
              >
                ✦
              </span>
              <span
                aria-hidden="true"
                className="sparkle-accent sparkle-accent-delay absolute -right-2 top-3 text-xl text-[#ffb3bd]"
              >
                ✦
              </span>
              <span
                aria-hidden="true"
                className="sparkle-accent sparkle-accent-slow absolute -bottom-1 left-4 text-lg text-[#fff2f2]"
              >
                ✦
              </span>
              <h1 className="year-hero font-display text-[4.75rem] sm:text-[5.75rem] font-bold leading-none tabular-nums">
                2027
              </h1>
            </div>
            <h2 className="scene-title font-display text-[1.65rem] sm:text-[1.85rem] font-bold leading-[1.45] text-[#fff2f2]">
              Happy New Year, Mariia! 🎆
            </h2>
            <p className="note-line text-[1.125rem] leading-[1.85] text-[#fff2f2]">
              Stay exactly as wonderful as you are. Cheers to us 🥂❤️
            </p>
            <button
              type="button"
              onClick={handleReplay}
              className="cta-button mt-3 min-h-[48px] cursor-pointer rounded-full px-8 py-3 text-[1.05rem] whitespace-nowrap"
            >
              Play it again 🔁
            </button>
          </section>
        )}
      </main>

      <nav
        aria-label="Greeting steps"
        className="relative z-10 flex items-center justify-center gap-1 pb-5 pt-2"
      >
        {SCENE_LABELS.map((label, idx) => {
          const isCurrent = idx === sceneIndex;
          return (
            <button
              key={label}
              type="button"
              aria-label={`Go to ${label}`}
              aria-current={isCurrent ? 'step' : undefined}
              onClick={() => goToScene(idx)}
              className="group flex h-11 w-9 items-center justify-center cursor-pointer bg-transparent border-0"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'h-2 w-6 bg-[#ff3b52] shadow-[0_0_12px_rgba(255,59,82,0.9)] scale-105'
                    : 'h-2 w-2 bg-[#ffb3bd]/35 group-hover:bg-[#ffb3bd]/80 group-hover:scale-125'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
