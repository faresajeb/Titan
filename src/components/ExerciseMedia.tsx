import { useEffect, useMemo, useState } from 'react';
import { Dumbbell, Maximize2, Pause, Play, X } from 'lucide-react';
import { findExerciseMedia } from '../lib/exerciseMedia';

interface Props {
  name: string;
}

const FRAME_MS = 1400;

const prefersReducedMotion = (): boolean => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const FRAME_LABELS = ['Start position', 'End position'] as const;

interface ThumbProps {
  name: string;
  className?: string;
}

/** Small static reference thumbnail used in the workout editor and exercise picker. */
export function ExerciseThumb({ name, className = 'h-11 w-16' }: ThumbProps) {
  const media = useMemo(() => findExerciseMedia(name), [name]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [media]);

  if (!media || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg border border-line/60 bg-elevated text-subtle ${className}`}
        aria-hidden="true"
      >
        <Dumbbell size={16} />
      </div>
    );
  }

  return (
    <div className={`shrink-0 overflow-hidden rounded-lg border border-line/60 bg-elevated ${className}`}>
      <img
        src={media.frames[0]}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/** Theme-framed exercise demo: crossfades start/end photos and opens a larger animated view on click. */
export default function ExerciseMedia({ name }: Props) {
  const media = useMemo(() => findExerciseMedia(name), [name]);
  const [frame, setFrame] = useState(0);
  const [autoPlay, setAutoPlay] = useState(() => !prefersReducedMotion());
  const [loaded, setLoaded] = useState<[boolean, boolean]>([false, false]);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setFrame(0);
    setLoaded([false, false]);
    setFailed(false);
    setAutoPlay(!prefersReducedMotion());
  }, [media]);

  const animating = Boolean(media) && !failed && autoPlay;

  useEffect(() => {
    if (!animating) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 2), FRAME_MS);
    return () => window.clearInterval(id);
  }, [animating]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const markLoaded = (index: number) => {
    setLoaded((prev) => {
      if (prev[index]) return prev;
      return index === 0 ? [true, prev[1]] : [prev[0], true];
    });
  };

  const closeModal = () => {
    setOpen(false);
    setFrame(0);
    setAutoPlay(!prefersReducedMotion());
  };

  const selectFrame = (index: number) => {
    setAutoPlay(false);
    setFrame(index);
  };

  if (!media || failed) {
    return (
      <div
        className="relative flex aspect-[3/2] w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line/70 bg-gradient-to-br from-elevated via-surface to-app text-subtle sm:w-44"
        aria-hidden="true"
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.14),transparent_62%)]" />
        <Dumbbell size={26} className="relative" />
      </div>
    );
  }

  const imageClass = (index: number): string =>
    [
      'absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.03]',
      frame === index ? 'opacity-100' : 'opacity-0',
      loaded[index] ? 'blur-0' : 'scale-105 blur-md',
    ].join(' ');

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-xl border border-line/70 bg-gradient-to-br from-elevated via-surface to-app text-left shadow-lg shadow-black/20 transition-all duration-300 hover:border-emerald-500/60 hover:shadow-[0_10px_30px_-12px_rgba(16,185,129,0.45)] focus:outline-none focus-visible:border-emerald-500 focus-visible:ring-2 focus-visible:ring-emerald-500/40 sm:w-44"
        aria-label={`View exercise demo for ${name}`}
      >
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.16),transparent_60%)]" />
        {media.frames.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`${name} ${FRAME_LABELS[index].toLowerCase()}`}
            loading="lazy"
            draggable={false}
            ref={(el) => {
              if (el?.complete && el.naturalWidth > 0) markLoaded(index);
            }}
            onLoad={() => markLoaded(index)}
            onError={() => setFailed(true)}
            className={imageClass(index)}
          />
        ))}
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/10" />
        <span className="pointer-events-none absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-md border border-white/15 bg-black/45 text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
          <Maximize2 size={13} />
        </span>
        <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${animating ? 'animate-pulse' : ''}`} />
          Demo
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-app/80 p-4 backdrop-blur-md animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} demonstration`}
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line/70 bg-surface shadow-2xl shadow-black/50"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line/60 px-5 py-4">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-500">
                  Exercise demo
                </p>
                <h4 className="mt-1 truncate text-base font-semibold text-ink">{name}</h4>
                {media.name.toLowerCase() !== name.toLowerCase() && (
                  <p className="mt-0.5 truncate text-xs text-subtle">Reference: {media.name}</p>
                )}
              </div>
              <button
                type="button"
                autoFocus
                onClick={closeModal}
                className="rounded-lg border border-line/70 p-1.5 text-muted transition-colors hover:border-line hover:bg-elevated hover:text-ink focus:outline-none focus-visible:border-emerald-500"
                aria-label="Close demonstration"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative aspect-[3/2] w-full overflow-hidden bg-gradient-to-br from-elevated via-surface to-app">
              <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.16),transparent_60%)]" />
              {media.frames.map((src, index) => (
                <img
                  key={src}
                  src={src}
                  alt={`${name} ${FRAME_LABELS[index].toLowerCase()}`}
                  draggable={false}
                  ref={(el) => {
                    if (el?.complete && el.naturalWidth > 0) markLoaded(index);
                  }}
                  onLoad={() => markLoaded(index)}
                  onError={() => setFailed(true)}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    frame === index ? 'opacity-100' : 'opacity-0'
                  } ${loaded[index] ? 'blur-0' : 'scale-105 blur-md'}`}
                />
              ))}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                <span className={`h-1.5 w-1.5 rounded-full bg-emerald-400 ${animating ? 'animate-pulse' : ''}`} />
                {FRAME_LABELS[frame]}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div
                className="inline-flex rounded-lg border border-line/70 bg-app/50 p-0.5 text-xs font-medium"
                role="group"
                aria-label="Preview position"
              >
                {FRAME_LABELS.map((label, index) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => selectFrame(index)}
                    aria-pressed={frame === index}
                    className={`rounded-md px-3 py-1.5 transition-colors ${
                      frame === index
                        ? 'bg-emerald-500/15 text-emerald-600 ring-1 ring-inset ring-emerald-500/30 dark:text-emerald-400'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {label.replace(' position', '')}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className="inline-flex items-center gap-2 rounded-lg border border-line/70 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-emerald-500/50 hover:text-ink focus:outline-none focus-visible:border-emerald-500"
              >
                {autoPlay ? <Pause size={14} /> : <Play size={14} />}
                {autoPlay ? 'Pause animation' : 'Play animation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
