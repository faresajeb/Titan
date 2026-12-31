import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Dumbbell, Plus, Search, X } from 'lucide-react';
import {
  filterCatalog,
  formatEquipment,
  MUSCLE_GROUP_LABELS,
  MUSCLE_GROUPS,
  type CatalogExercise,
  type MuscleGroupId,
} from '../lib/exerciseCatalog';

interface Props {
  /** Names already in the workout being edited; shown with a checkmark and not added twice in a row. */
  existingNames: string[];
  onAdd: (name: string) => void;
  onClose: () => void;
}

type GroupTab = MuscleGroupId | 'all';

const TABS: { id: GroupTab; label: string }[] = [
  { id: 'all', label: 'All' },
  ...MUSCLE_GROUPS.map((group) => ({ id: group.id as GroupTab, label: group.label })),
];

function PickerThumb({ exercise }: { exercise: CatalogExercise }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-line/60 bg-elevated text-subtle">
        <Dumbbell size={16} />
      </span>
    );
  }
  return (
    <span className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-line/60 bg-elevated">
      <img
        src={exercise.image}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </span>
  );
}

export default function ExercisePicker({ existingNames, onAdd, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<GroupTab>('all');
  const searchRef = useRef<HTMLInputElement>(null);

  const added = useMemo(
    () => new Set(existingNames.map((name) => name.trim().toLowerCase())),
    [existingNames],
  );
  const results = useMemo(() => filterCatalog(group, query), [group, query]);
  const searching = query.trim().length > 0;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-app/80 p-0 backdrop-blur-md animate-fade-in sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Exercise library"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-line/70 bg-surface shadow-2xl shadow-black/50 sm:max-h-[85vh] sm:rounded-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line/60 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-500">
              Exercise Library
            </p>
            <h3 className="mt-1 text-lg font-bold text-ink">Add Exercises</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line/70 p-1.5 text-muted transition-colors hover:border-line hover:bg-elevated hover:text-ink focus:outline-none focus-visible:border-emerald-500"
            aria-label="Close exercise library"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 border-b border-line/60 px-5 py-4">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search exercises..."
              aria-label="Search exercises"
              className="w-full rounded-lg border border-line bg-elevated py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-subtle focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div
            className="flex gap-1.5 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Muscle groups"
          >
            {TABS.map((tab) => {
              const selected = group === tab.id && !searching;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setGroup(tab.id);
                    setQuery('');
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'border-line/70 bg-elevated/40 text-muted hover:border-line hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line/70 py-12 text-center">
              <Search size={20} className="text-subtle" />
              <p className="text-sm font-medium text-ink">No exercises found</p>
              <p className="text-xs text-subtle">Try a different name or muscle group.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {results.map((exercise) => {
                const isAdded = added.has(exercise.name.toLowerCase());
                return (
                  <button
                    key={exercise.id}
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAdd(exercise.name)}
                    title={exercise.name}
                    aria-label={isAdded ? `${exercise.name} added` : `Add ${exercise.name}`}
                    className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 focus:outline-none focus-visible:border-emerald-500 ${
                      isAdded
                        ? 'cursor-default border-emerald-500/40 bg-emerald-500/10'
                        : 'border-line/60 bg-elevated/40 hover:border-emerald-500/50 hover:bg-elevated'
                    }`}
                  >
                    <PickerThumb exercise={exercise} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{exercise.name}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-subtle">
                        {MUSCLE_GROUP_LABELS[exercise.group]} · {formatEquipment(exercise.equipment)}
                      </span>
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isAdded
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
                          : 'border-line/70 text-muted group-hover:border-emerald-500/50 group-hover:text-emerald-500'
                      }`}
                    >
                      {isAdded ? <Check size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line/60 px-5 py-4">
          <p className="text-xs text-muted">
            {searching
              ? `${results.length} ${results.length === 1 ? 'result' : 'results'} across all muscle groups`
              : `${results.length} ${results.length === 1 ? 'exercise' : 'exercises'}`}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
