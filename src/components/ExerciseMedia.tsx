import { useEffect, useMemo, useState } from 'react';
import { Dumbbell, X } from 'lucide-react';
import { findExerciseMedia } from '../lib/exerciseMedia';

interface Props {
  name: string;
}

const FRAME_MS = 900;

/** Exercise demo thumbnail (alternating start/end frames) with an enlarged view on click. */
export default function ExerciseMedia({ name }: Props) {
  const media = useMemo(() => findExerciseMedia(name), [name]);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFrame(0);
    setFailed(false);
  }, [media]);

  useEffect(() => {
    if (!media || failed || paused) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % 2), FRAME_MS);
    return () => window.clearInterval(id);
  }, [media, failed, paused]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!media || failed) {
    return (
      <div
        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-line/60 bg-elevated text-subtle sm:h-28 sm:w-28"
        aria-hidden="true"
      >
        <Dumbbell size={26} />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line/60 bg-elevated transition-colors hover:border-emerald-500/60 focus:border-emerald-500 focus:outline-none sm:h-28 sm:w-28"
        aria-label={`View exercise demo for ${name}`}
      >
        <img
          src={media.frames[frame]}
          alt={`${name} demonstration`}
          loading="lazy"
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[10px] font-semibold uppercase tracking-wide text-white">
          Demo
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} demonstration`}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-line/60 bg-surface p-5"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h4 className="truncate font-semibold text-ink">{name}</h4>
                <p className="truncate text-xs text-subtle">{media.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
                aria-label="Close demonstration"
              >
                <X size={18} />
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-line/60 bg-elevated">
              <img
                src={media.frames[frame]}
                alt={`${name} demonstration`}
                className="mx-auto h-72 w-full object-contain"
                onError={() => setFailed(true)}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>Start / end position</span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="rounded-md border border-line/70 px-2.5 py-1 font-medium text-muted hover:text-ink"
              >
                {paused ? 'Play' : 'Pause'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
