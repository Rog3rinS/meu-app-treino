export type StrengthSex = 'male' | 'female';

export type StrengthLevelLabel =
  | 'Zero'
  | 'Iniciante'
  | 'Novato'
  | 'Intermediário'
  | 'Avançado'
  | 'Elite';

export type StrengthClassification = {
  level: StrengthLevelLabel;
  colorHex: string;
  percent: number; // 0..100
};

export type StrengthStandard = {
  // Thresholds for each level (ascending). Value is either 1RM/BW ratio (if bodyWeightKg provided)
  // or an absolute 1RM estimate in kg (if bodyWeightKg not provided).
  ratio?: Record<StrengthSex, [number, number, number, number, number]>; // beginner..elite
  absoluteKg?: Record<StrengthSex, [number, number, number, number, number]>; // beginner..elite
};

// Requested color semantics: white (zero), green, yellow, red, purple/neon.
// We keep colors local to this util so UI can stay theme-driven elsewhere.
export const STRENGTH_LEVELS: { level: StrengthLevelLabel; colorHex: string }[] = [
  { level: 'Zero', colorHex: '#FFFFFF' },
  { level: 'Iniciante', colorHex: '#22C55E' },
  { level: 'Novato', colorHex: '#84CC16' },
  { level: 'Intermediário', colorHex: '#FACC15' },
  { level: 'Avançado', colorHex: '#EF4444' },
  { level: 'Elite', colorHex: '#A855F7' },
];

// Canonical keys. These are mapped from the app's exercise ids.
export type StrengthExerciseKey =
  | 'bench_press'
  | 'incline_bench_press'
  | 'squat'
  | 'leg_press'
  | 'lat_pulldown'
  | 'barbell_row'
  | 'overhead_press'
  | 'lateral_raise'
  | 'bicep_curl'
  | 'tricep_pushdown';

export const EXERCISE_ALIASES: Record<string, StrengthExerciseKey> = {
  // Chest
  supino_reto: 'bench_press',
  supino_inclinado: 'incline_bench_press',

  // Legs
  agachamento_livre: 'squat',
  leg_press: 'leg_press',

  // Back
  puxada_alta: 'lat_pulldown',
  remada_curvada: 'barbell_row',

  // Shoulders
  desenvolvimento: 'overhead_press',
  elevacao_lateral: 'lateral_raise',

  // Arms
  rosca_direta: 'bicep_curl',
  triceps_corda: 'tricep_pushdown',
};

// Practical, simplified strength standards (1RM estimates). Values are intentionally conservative
// and tuned to be stable for beginners; they can be refined later.
export const STRENGTH_STANDARDS: Record<StrengthExerciseKey, StrengthStandard> = {
  bench_press: {
    ratio: { male: [0.5, 0.75, 1.0, 1.3, 1.6], female: [0.3, 0.5, 0.7, 0.9, 1.1] },
    absoluteKg: { male: [20, 40, 60, 85, 110], female: [10, 20, 35, 50, 65] },
  },
  incline_bench_press: {
    ratio: { male: [0.4, 0.65, 0.9, 1.15, 1.4], female: [0.25, 0.42, 0.6, 0.78, 0.95] },
    absoluteKg: { male: [15, 30, 50, 70, 95], female: [8, 16, 28, 40, 55] },
  },
  squat: {
    ratio: { male: [0.75, 1.0, 1.5, 2.0, 2.5], female: [0.5, 0.75, 1.1, 1.5, 1.9] },
    absoluteKg: { male: [40, 70, 100, 140, 180], female: [25, 45, 70, 95, 125] },
  },
  leg_press: {
    ratio: { male: [1.5, 2.0, 2.7, 3.5, 4.5], female: [1.0, 1.4, 2.0, 2.7, 3.5] },
    absoluteKg: { male: [80, 140, 200, 280, 360], female: [55, 95, 140, 200, 260] },
  },
  lat_pulldown: {
    ratio: { male: [0.45, 0.65, 0.9, 1.15, 1.45], female: [0.25, 0.4, 0.6, 0.8, 1.0] },
    absoluteKg: { male: [25, 40, 60, 80, 105], female: [15, 25, 38, 52, 70] },
  },
  barbell_row: {
    ratio: { male: [0.45, 0.7, 1.0, 1.3, 1.6], female: [0.25, 0.42, 0.62, 0.82, 1.05] },
    absoluteKg: { male: [25, 45, 70, 95, 125], female: [15, 25, 40, 55, 75] },
  },
  overhead_press: {
    ratio: { male: [0.3, 0.45, 0.65, 0.85, 1.05], female: [0.18, 0.28, 0.4, 0.55, 0.7] },
    absoluteKg: { male: [15, 25, 40, 55, 70], female: [8, 14, 22, 32, 42] },
  },
  lateral_raise: {
    ratio: { male: [0.08, 0.12, 0.18, 0.25, 0.32], female: [0.05, 0.08, 0.12, 0.17, 0.22] },
    absoluteKg: { male: [6, 10, 14, 18, 24], female: [3, 6, 8, 12, 16] },
  },
  bicep_curl: {
    ratio: { male: [0.12, 0.18, 0.26, 0.34, 0.45], female: [0.07, 0.11, 0.16, 0.22, 0.3] },
    absoluteKg: { male: [10, 16, 24, 32, 42], female: [6, 10, 14, 20, 28] },
  },
  tricep_pushdown: {
    ratio: { male: [0.18, 0.28, 0.4, 0.55, 0.7], female: [0.1, 0.18, 0.28, 0.38, 0.5] },
    absoluteKg: { male: [18, 28, 40, 55, 75], female: [10, 18, 28, 40, 55] },
  },
};
