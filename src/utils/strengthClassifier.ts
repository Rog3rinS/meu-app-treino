import {
  EXERCISE_ALIASES,
  STRENGTH_LEVELS,
  STRENGTH_STANDARDS,
  StrengthClassification,
  StrengthExerciseKey,
  StrengthLevelLabel,
  StrengthSex,
} from './strengthStandards';

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

function clampInt(min: number, x: number, max: number) {
  return Math.max(min, Math.min(max, x));
}

function toNumber(v: unknown) {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function resolveStrengthExerciseKey(exerciseId: string): StrengthExerciseKey | null {
  const input = String(exerciseId || '').trim();
  if (!input) return null;

  // Accept i18n keys such as "exercise.supino_reto".
  const raw =
    input.includes('.') &&
    (input.startsWith('exercise.') ||
      input.startsWith('exercises.') ||
      input.startsWith('workout.'))
      ? input.split('.').pop() || input
      : input;

  return EXERCISE_ALIASES[raw] ?? (raw as any);
}

export function estimate1RM_Epley(weightKg: number, reps: number) {
  const w = Math.max(0, toNumber(weightKg));
  const r = clampInt(1, Math.floor(toNumber(reps) || 1), 20);
  if (r <= 1) return w;
  return w * (1 + r / 30);
}

function pickThresholds(
  exerciseKey: StrengthExerciseKey,
  sex: StrengthSex,
  bodyWeightKg?: number,
): { thresholds: number[]; metricLabel: 'ratio' | 'kg'; denom?: number } | null {
  const std = STRENGTH_STANDARDS[exerciseKey];
  if (!std) return null;

  const bw = toNumber(bodyWeightKg);
  if (bw > 0 && std.ratio?.[sex]) {
    return { thresholds: std.ratio[sex], metricLabel: 'ratio', denom: bw };
  }
  if (std.absoluteKg?.[sex]) {
    return { thresholds: std.absoluteKg[sex], metricLabel: 'kg' };
  }
  return null;
}

export function getStrengthBenchmarksKg(args: {
  exerciseId: string;
  sex: StrengthSex;
  bodyWeightKg?: number;
}): {
  beginnerKg: number;
  noviceKg: number;
  intermediateKg: number;
  advancedKg: number;
  eliteKg: number;
} | null {
  const key = resolveStrengthExerciseKey(args.exerciseId);
  if (!key || !(key in STRENGTH_STANDARDS)) return null;

  const picked = pickThresholds(key as StrengthExerciseKey, args.sex, args.bodyWeightKg);
  if (!picked) return null;

  const thresholds = picked.thresholds;
  const toKg = (v: number) => {
    if (picked.metricLabel === 'ratio') {
      const bw = toNumber(args.bodyWeightKg);
      if (bw <= 0) return 0;
      return v * bw;
    }
    return v;
  };

  return {
    beginnerKg: toKg(thresholds[0]),
    noviceKg: toKg(thresholds[1]),
    intermediateKg: toKg(thresholds[2]),
    advancedKg: toKg(thresholds[3]),
    eliteKg: toKg(thresholds[4]),
  };
}

function computePercent(value: number, thresholds: number[]) {
  // thresholds are [beginner, novice, intermediate, advanced, elite]
  const v = Math.max(0, value);

  const bands = [0, ...thresholds];
  const top = thresholds[thresholds.length - 1] ?? 1;

  if (v <= 0) return 0;
  if (v >= top) return 100;

  // Find segment and interpolate into 0..100.
  for (let i = 0; i < thresholds.length; i++) {
    const a = bands[i];
    const b = bands[i + 1];
    if (v <= b) {
      const segT = b === a ? 0 : (v - a) / (b - a);
      const segStart = (i / thresholds.length) * 100;
      const segEnd = ((i + 1) / thresholds.length) * 100;
      return Math.round(segStart + (segEnd - segStart) * clamp01(segT));
    }
  }

  return 100;
}

function computeLevel(value: number, thresholds: number[]): StrengthLevelLabel {
  if (value <= 0) return 'Zero';
  if (value < thresholds[0]) return 'Iniciante';
  if (value < thresholds[1]) return 'Novato';
  if (value < thresholds[2]) return 'Intermediário';
  if (value < thresholds[3]) return 'Avançado';
  if (value < thresholds[4]) return 'Avançado';
  return 'Elite';
}

export function classifyStrength(args: {
  exerciseId: string;
  liftedWeightKg: number;
  bodyWeightKg?: number;
  sex: StrengthSex;
}): StrengthClassification {
  const sex = args.sex;
  const w = Math.max(0, toNumber(args.liftedWeightKg));

  const key = resolveStrengthExerciseKey(args.exerciseId);
  if (!key || !(key in STRENGTH_STANDARDS)) {
    // Unknown exercise: still return something stable
    const percent = w <= 0 ? 0 : Math.min(100, Math.round((w / 100) * 100));
    const level: StrengthLevelLabel =
      w <= 0
        ? 'Zero'
        : percent < 20
        ? 'Iniciante'
        : percent < 40
        ? 'Novato'
        : percent < 60
        ? 'Intermediário'
        : percent < 85
        ? 'Avançado'
        : 'Elite';
    const colorHex = STRENGTH_LEVELS.find((l) => l.level === level)?.colorHex ?? '#FFFFFF';
    return { level, colorHex, percent };
  }

  const picked = pickThresholds(key as StrengthExerciseKey, sex, args.bodyWeightKg);
  if (!picked) {
    const level: StrengthLevelLabel = w <= 0 ? 'Zero' : 'Iniciante';
    const colorHex = STRENGTH_LEVELS.find((l) => l.level === level)?.colorHex ?? '#FFFFFF';
    return { level, colorHex, percent: w <= 0 ? 0 : 20 };
  }

  const thresholds = picked.thresholds;
  const metricValue = picked.metricLabel === 'ratio' && picked.denom ? w / picked.denom : w;

  const level = computeLevel(metricValue, thresholds);
  const percent = computePercent(metricValue, thresholds);
  const colorHex = STRENGTH_LEVELS.find((l) => l.level === level)?.colorHex ?? '#FFFFFF';

  return { level, colorHex, percent };
}
