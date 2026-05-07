import type { ImageSourcePropType } from 'react-native';
import { TRANSLATIONS } from '../i18n';
import { getExerciseImage } from './exerciseImageMapping';

export interface ExerciseCatalogItem {
  id: string;
  nameKey: string;
  muscleId: string;
}

// Legacy image map removed - now using only the new dynamic image system from exercises/ folder

export function getExerciseImageSource(idOrName: string): ImageSourcePropType | undefined {
  const raw = String(idOrName || '').trim();
  if (!raw) return undefined;

  let exerciseId = raw;

  // If an i18n key is passed (e.g. "exercise.supino_reto"), use the last segment.
  if (
    raw.includes('.') &&
    (raw.startsWith('exercise.') || raw.startsWith('exercises.') || raw.startsWith('workout.'))
  ) {
    const last = raw.split('.').pop();
    if (last) exerciseId = last;
  }

  // Try to resolve from any locale label if not a direct ID
  const resolved = resolveExerciseIdFromAnyLocaleLabel(exerciseId);
  if (resolved) exerciseId = resolved;

  // Try new dynamic image system (from exercises/ folder)
  const newImage = getExerciseImage(exerciseId, 0);
  if (newImage) return newImage;

  return undefined;
}

function looksLikeUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function looksLikeOpaqueInternalId(value: string) {
  const v = String(value || '').trim();
  if (!v) return false;
  // Avoid false positives for known patterns.
  if (v.includes(' ') || v.includes('_') || v.includes('-') || v.includes('.')) return false;
  // Typical internal ids are long-ish base36/base62-like strings.
  if (v.length < 12) return false;
  if (!/^[a-z0-9]+$/i.test(v)) return false;
  const hasLetter = /[a-z]/i.test(v);
  const hasDigit = /\d/.test(v);
  return hasLetter && hasDigit;
}

function humanizeIdentifier(input: string) {
  const cleaned = String(input || '').trim();
  if (!cleaned) return '';

  // If it's an i18n key like "exercise.supino_reto", keep the last segment.
  const last = cleaned.includes('.') ? cleaned.split('.').pop() || cleaned : cleaned;

  const spaced = last.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();

  // Basic title-case.
  return spaced
    .split(' ')
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function normalizeForLookup(input: string) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}+/gu, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
}

let labelToExerciseIdCache: Map<string, string> | null = null;

function buildLabelCache() {
  const m = new Map<string, string>();

  for (const ex of EXERCISE_CATALOG) {
    m.set(normalizeForLookup(ex.id), ex.id);
    m.set(normalizeForLookup(humanizeIdentifier(ex.id)), ex.id);
    m.set(normalizeForLookup(ex.nameKey), ex.id);

    for (const dict of Object.values(TRANSLATIONS)) {
      const label = (dict as any)?.[ex.nameKey];
      if (typeof label === 'string' && label.trim()) {
        m.set(normalizeForLookup(label), ex.id);
      }
    }
  }

  labelToExerciseIdCache = m;
}

function resolveExerciseIdFromAnyLocaleLabel(idOrName: string) {
  const raw = String(idOrName || '').trim();
  if (!raw) return null;

  // i18n key like "exercise.supino_reto" => id is last segment.
  if (
    raw.includes('.') &&
    (raw.startsWith('exercise.') || raw.startsWith('exercises.') || raw.startsWith('workout.'))
  ) {
    const last = raw.split('.').pop();
    if (last) return last;
  }

  if (!labelToExerciseIdCache) buildLabelCache();
  const hit = labelToExerciseIdCache!.get(normalizeForLookup(raw));
  return hit ?? null;
}

export function getExerciseName(t: (key: string, params?: any) => string, idOrName: string) {
  const raw = String(idOrName || '').trim();
  if (!raw) return t('common.unknown') || 'Desconhecido';

  // If a UUID accidentally leaks into UI, hide it behind a friendly label.
  if (looksLikeUuid(raw)) return t('common.unknown') || 'Desconhecido';

  // If an opaque internal id leaks into UI (e.g. WatermelonDB ids), hide it too.
  if (looksLikeOpaqueInternalId(raw)) return t('common.unknown') || 'Desconhecido';

  // If the app passed an i18n key directly, try translating it.
  if (
    raw.includes('.') &&
    (raw.startsWith('exercise.') || raw.startsWith('exercises.') || raw.startsWith('workout.'))
  ) {
    const translated = t(raw);
    if (translated && translated !== raw) return translated;
    return humanizeIdentifier(raw);
  }

  const found = EXERCISE_CATALOG.find((e) => e.id === raw);
  if (!found) {
    const resolved = resolveExerciseIdFromAnyLocaleLabel(raw);
    const resolvedFound = resolved ? EXERCISE_CATALOG.find((e) => e.id === resolved) : undefined;
    if (!resolvedFound) return humanizeIdentifier(raw);

    const translatedResolved = t(resolvedFound.nameKey);
    if (!translatedResolved || translatedResolved === resolvedFound.nameKey)
      return humanizeIdentifier(resolvedFound.id);
    return translatedResolved;
  }

  const translated = t(found.nameKey);
  // Many i18n libs return the key when missing.
  if (!translated || translated === found.nameKey) return humanizeIdentifier(found.id);
  return translated;
}

export function getExerciseMuscleLabel(t: (key: string, params?: any) => string, idOrName: string) {
  const raw = String(idOrName || '').trim();
  const found = EXERCISE_CATALOG.find((e) => e.id === raw);
  const muscleId = found?.muscleId;
  if (!muscleId) return t('muscle.general');
  return t(`muscle.${muscleId}`);
}

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  // --- PEITO (Chest) ---
  { id: 'supino_reto', nameKey: 'exercise.supino_reto', muscleId: 'chest' },
  { id: 'supino_reto_halteres', nameKey: 'exercise.supino_reto_halteres', muscleId: 'chest' },
  { id: 'supino_inclinado', nameKey: 'exercise.supino_inclinado', muscleId: 'chest' },
  {
    id: 'supino_inclinado_halteres',
    nameKey: 'exercise.supino_inclinado_halteres',
    muscleId: 'chest',
  },
  { id: 'supino_declinado', nameKey: 'exercise.supino_declinado', muscleId: 'chest' },
  { id: 'supino_maquina', nameKey: 'exercise.supino_maquina', muscleId: 'chest' },
  { id: 'crucifixo_reto', nameKey: 'exercise.crucifixo_reto', muscleId: 'chest' },
  { id: 'crucifixo_inclinado', nameKey: 'exercise.crucifixo_inclinado', muscleId: 'chest' },
  { id: 'voador_peitoral', nameKey: 'exercise.voador_peitoral', muscleId: 'chest' }, // Pec Deck
  { id: 'crossover_polia', nameKey: 'exercise.crossover_polia', muscleId: 'chest' },
  { id: 'flexao_braco', nameKey: 'exercise.flexao_braco', muscleId: 'chest' },
  { id: 'flexao_declinada', nameKey: 'exercise.flexao_declinada', muscleId: 'chest' },
  { id: 'mergulho_paralelas', nameKey: 'exercise.mergulho_paralelas', muscleId: 'chest' },
  { id: 'pullover_haltere', nameKey: 'exercise.pullover_haltere', muscleId: 'chest' },

  // Extras (Chest)
  { id: 'decline_dumbbell_press', nameKey: 'exercise.decline_dumbbell_press', muscleId: 'chest' },
  { id: 'decline_fly', nameKey: 'exercise.decline_fly', muscleId: 'chest' },
  { id: 'dumbbell_floor_fly', nameKey: 'exercise.dumbbell_floor_fly', muscleId: 'chest' },
  { id: 'incline_cable_fly', nameKey: 'exercise.incline_cable_fly', muscleId: 'chest' },
  { id: 'incline_chest_press', nameKey: 'exercise.incline_chest_press', muscleId: 'chest' },
  { id: 'push_up_exercise_ball', nameKey: 'exercise.push_up_exercise_ball', muscleId: 'chest' },
  {
    id: 'chest_press_resistance_band',
    nameKey: 'exercise.chest_press_resistance_band',
    muscleId: 'chest',
  },

  // --- COSTAS (Back) ---
  { id: 'puxada_alta', nameKey: 'exercise.puxada_alta', muscleId: 'back' },
  { id: 'puxada_triangulo', nameKey: 'exercise.puxada_triangulo', muscleId: 'back' },
  { id: 'puxada_frente', nameKey: 'exercise.puxada_frente', muscleId: 'back' },
  { id: 'barra_fixa', nameKey: 'exercise.barra_fixa', muscleId: 'back' },
  { id: 'barra_assistida', nameKey: 'exercise.barra_assistida', muscleId: 'back' },
  { id: 'remada_curvada', nameKey: 'exercise.remada_curvada', muscleId: 'back' },
  { id: 'remada_unilateral', nameKey: 'exercise.remada_unilateral', muscleId: 'back' },
  { id: 'remada_baixa', nameKey: 'exercise.remada_baixa', muscleId: 'back' },
  { id: 'remada_cavalinho', nameKey: 'exercise.remada_cavalinho', muscleId: 'back' },
  { id: 'levantamento_terra', nameKey: 'exercise.levantamento_terra', muscleId: 'back' },
  { id: 'hiperextensao_lombar', nameKey: 'exercise.hiperextensao_lombar', muscleId: 'back' },
  { id: 'pulldown_polia', nameKey: 'exercise.pulldown_polia', muscleId: 'back' },

  // Extras (Back)
  { id: 'good_morning_banded', nameKey: 'exercise.good_morning_banded', muscleId: 'back' },
  { id: 'reverse_fly_band', nameKey: 'exercise.reverse_fly_band', muscleId: 'back' },
  { id: 'deadlift_cable', nameKey: 'exercise.deadlift_cable', muscleId: 'back' },
  { id: 'deadlift_dumbbell', nameKey: 'exercise.deadlift_dumbbell', muscleId: 'back' },
  {
    id: 'romanian_deadlift_dumbbell',
    nameKey: 'exercise.romanian_deadlift_dumbbell',
    muscleId: 'back',
  },
  { id: 'good_morning', nameKey: 'exercise.good_morning', muscleId: 'back' },
  { id: 'pull_up_neutral_grip', nameKey: 'exercise.pull_up_neutral_grip', muscleId: 'back' },
  { id: 'back_extension_bench', nameKey: 'exercise.back_extension_bench', muscleId: 'back' },
  { id: 'incline_dumbbell_row', nameKey: 'exercise.incline_dumbbell_row', muscleId: 'back' },
  { id: 'inverted_row', nameKey: 'exercise.inverted_row', muscleId: 'back' },
  {
    id: 'deadlift_resistance_band',
    nameKey: 'exercise.deadlift_resistance_band',
    muscleId: 'back',
  },
  { id: 'row_resistance_band', nameKey: 'exercise.row_resistance_band', muscleId: 'back' },
  { id: 'back_extension_seated', nameKey: 'exercise.back_extension_seated', muscleId: 'back' },
  { id: 'good_morning_seated', nameKey: 'exercise.good_morning_seated', muscleId: 'back' },
  { id: 'machine_row_seated', nameKey: 'exercise.machine_row_seated', muscleId: 'back' },
  { id: 'deadlift_sumo', nameKey: 'exercise.deadlift_sumo', muscleId: 'back' },
  { id: 'pull_up_wide_grip', nameKey: 'exercise.pull_up_wide_grip', muscleId: 'back' },

  // --- OMBROS (Shoulders) ---
  { id: 'desenvolvimento', nameKey: 'exercise.desenvolvimento', muscleId: 'shoulders' },
  {
    id: 'desenvolvimento_halteres',
    nameKey: 'exercise.desenvolvimento_halteres',
    muscleId: 'shoulders',
  },
  {
    id: 'desenvolvimento_arnold',
    nameKey: 'exercise.desenvolvimento_arnold',
    muscleId: 'shoulders',
  },
  { id: 'elevacao_lateral', nameKey: 'exercise.elevacao_lateral', muscleId: 'shoulders' },
  { id: 'elevacao_frontal', nameKey: 'exercise.elevacao_frontal', muscleId: 'shoulders' },
  {
    id: 'elevacao_frontal_halteres',
    nameKey: 'exercise.elevacao_frontal_halteres',
    muscleId: 'shoulders',
  },
  { id: 'crucifixo_inverso', nameKey: 'exercise.crucifixo_inverso', muscleId: 'shoulders' },
  {
    id: 'crucifixo_inverso_maquina',
    nameKey: 'exercise.crucifixo_inverso_maquina',
    muscleId: 'shoulders',
  },
  { id: 'face_pull', nameKey: 'exercise.face_pull', muscleId: 'shoulders' }, // Adicionado
  { id: 'encolhimento_ombros', nameKey: 'exercise.encolhimento_ombros', muscleId: 'shoulders' },
  { id: 'remada_alta', nameKey: 'exercise.remada_alta', muscleId: 'shoulders' },

  // Extras (Shoulders)
  {
    id: 'upright_row_resistance_band',
    nameKey: 'exercise.upright_row_resistance_band',
    muscleId: 'shoulders',
  },
  {
    id: 'shoulder_press_cable_seated',
    nameKey: 'exercise.shoulder_press_cable_seated',
    muscleId: 'shoulders',
  },

  // --- PERNAS (Legs) - Inclui Quadríceps, Posterior e Glúteos ---
  { id: 'agachamento_livre', nameKey: 'exercise.agachamento_livre', muscleId: 'legs' },
  { id: 'agachamento_frontal', nameKey: 'exercise.agachamento_frontal', muscleId: 'legs' },
  { id: 'agachamento_sumo', nameKey: 'exercise.agachamento_sumo', muscleId: 'legs' },
  { id: 'agachamento_hack', nameKey: 'exercise.agachamento_hack', muscleId: 'legs' },
  { id: 'agachamento_bulgaro', nameKey: 'exercise.agachamento_bulgaro', muscleId: 'legs' },
  { id: 'leg_press', nameKey: 'exercise.leg_press', muscleId: 'legs' },
  { id: 'extensora', nameKey: 'exercise.extensora', muscleId: 'legs' },
  { id: 'flexora_deitada', nameKey: 'exercise.flexora_deitada', muscleId: 'legs' },
  { id: 'flexora_sentada', nameKey: 'exercise.flexora_sentada', muscleId: 'legs' },
  { id: 'stiff', nameKey: 'exercise.stiff', muscleId: 'legs' },
  { id: 'avanco', nameKey: 'exercise.avanco', muscleId: 'legs' },
  { id: 'afundo', nameKey: 'exercise.afundo', muscleId: 'legs' },
  { id: 'step_up', nameKey: 'exercise.step_up', muscleId: 'legs' },
  // Glúteos mapeados para legs:
  { id: 'elevacao_pelvica', nameKey: 'exercise.elevacao_pelvica', muscleId: 'legs' },
  { id: 'coice_polia', nameKey: 'exercise.coice_polia', muscleId: 'legs' },
  { id: 'abducao_quadril', nameKey: 'exercise.abducao_quadril', muscleId: 'legs' },
  { id: 'aducao_quadril', nameKey: 'exercise.aducao_quadril', muscleId: 'legs' }, // Adicionado

  // Extras (Legs)
  { id: 'lunge_barbell', nameKey: 'exercise.lunge_barbell', muscleId: 'legs' },
  { id: 'step_up_barbell', nameKey: 'exercise.step_up_barbell', muscleId: 'legs' },
  { id: 'side_lunge', nameKey: 'exercise.side_lunge', muscleId: 'legs' },
  { id: 'step_up_sideways', nameKey: 'exercise.step_up_sideways', muscleId: 'legs' },
  { id: 'zercher_squat', nameKey: 'exercise.zercher_squat', muscleId: 'legs' },

  // --- PANTURRILHAS (Calves) ---
  { id: 'panturrilha_em_pe', nameKey: 'exercise.panturrilha_em_pe', muscleId: 'calves' },
  { id: 'panturrilha_sentado', nameKey: 'exercise.panturrilha_sentado', muscleId: 'calves' },
  { id: 'panturrilha_leg_press', nameKey: 'exercise.panturrilha_leg_press', muscleId: 'calves' },

  // Extras (Calves)
  { id: 'calf_raise_band', nameKey: 'exercise.calf_raise_band', muscleId: 'calves' },
  { id: 'donkey_calf_raise', nameKey: 'exercise.donkey_calf_raise', muscleId: 'calves' },
  {
    id: 'seated_barbell_calf_raise',
    nameKey: 'exercise.seated_barbell_calf_raise',
    muscleId: 'calves',
  },
  {
    id: 'seated_dumbbell_calf_raise',
    nameKey: 'exercise.seated_dumbbell_calf_raise',
    muscleId: 'calves',
  },
  {
    id: 'standing_barbell_calf_raise',
    nameKey: 'exercise.standing_barbell_calf_raise',
    muscleId: 'calves',
  },

  // --- BÍCEPS (Biceps) ---
  { id: 'rosca_direta', nameKey: 'exercise.rosca_direta', muscleId: 'biceps' },
  { id: 'rosca_direta_halteres', nameKey: 'exercise.rosca_direta_halteres', muscleId: 'biceps' },
  { id: 'rosca_martelo', nameKey: 'exercise.rosca_martelo', muscleId: 'biceps' },
  { id: 'rosca_scott', nameKey: 'exercise.rosca_scott', muscleId: 'biceps' },
  { id: 'rosca_concentrada', nameKey: 'exercise.rosca_concentrada', muscleId: 'biceps' },
  { id: 'rosca_polia', nameKey: 'exercise.rosca_polia', muscleId: 'biceps' },
  { id: 'rosca_inversa', nameKey: 'exercise.rosca_inversa', muscleId: 'biceps' },

  // Extras (Biceps)
  { id: 'high_cable_curl', nameKey: 'exercise.high_cable_curl', muscleId: 'biceps' },
  {
    id: 'preacher_curl_incline_bench',
    nameKey: 'exercise.preacher_curl_incline_bench',
    muscleId: 'biceps',
  },
  { id: 'incline_dumbbell_curl', nameKey: 'exercise.incline_dumbbell_curl', muscleId: 'biceps' },

  // --- TRÍCEPS (Triceps) ---
  { id: 'triceps_corda', nameKey: 'exercise.triceps_corda', muscleId: 'triceps' },
  { id: 'triceps_barra', nameKey: 'exercise.triceps_barra', muscleId: 'triceps' },
  { id: 'triceps_testa', nameKey: 'exercise.triceps_testa', muscleId: 'triceps' },
  { id: 'triceps_frances', nameKey: 'exercise.triceps_frances', muscleId: 'triceps' },
  { id: 'triceps_coice', nameKey: 'exercise.triceps_coice', muscleId: 'triceps' },
  { id: 'mergulho_banco', nameKey: 'exercise.mergulho_banco', muscleId: 'triceps' },
  { id: 'supino_fechado', nameKey: 'exercise.supino_fechado', muscleId: 'triceps' },

  // Extras (Triceps)
  {
    id: 'overhead_triceps_extension_dumbbell_seated',
    nameKey: 'exercise.overhead_triceps_extension_dumbbell_seated',
    muscleId: 'triceps',
  },
  { id: 'skull_crusher_dumbbell', nameKey: 'exercise.skull_crusher_dumbbell', muscleId: 'triceps' },
  {
    id: 'triceps_extension_dumbbell',
    nameKey: 'exercise.triceps_extension_dumbbell',
    muscleId: 'triceps',
  },
  {
    id: 'one_arm_overhead_triceps_extension',
    nameKey: 'exercise.one_arm_overhead_triceps_extension',
    muscleId: 'triceps',
  },
  {
    id: 'triceps_kickback_resistance_band',
    nameKey: 'exercise.triceps_kickback_resistance_band',
    muscleId: 'triceps',
  },
  { id: 'triceps_kickback_cable', nameKey: 'exercise.triceps_kickback_cable', muscleId: 'triceps' },

  // --- ANTEBRAÇO (Forearms) ---
  { id: 'flexao_punho', nameKey: 'exercise.flexao_punho', muscleId: 'forearms' },
  { id: 'extensao_punho', nameKey: 'exercise.extensao_punho', muscleId: 'forearms' },

  // Extras (Forearms)
  { id: 'wrist_extension_band', nameKey: 'exercise.wrist_extension_band', muscleId: 'forearms' },
  { id: 'wrist_curl_cable', nameKey: 'exercise.wrist_curl_cable', muscleId: 'forearms' },
  { id: 'finger_curl', nameKey: 'exercise.finger_curl', muscleId: 'forearms' },
  {
    id: 'wrist_curl_hammer_grip',
    nameKey: 'exercise.wrist_curl_hammer_grip',
    muscleId: 'forearms',
  },
  {
    id: 'reverse_wrist_curl_standing',
    nameKey: 'exercise.reverse_wrist_curl_standing',
    muscleId: 'forearms',
  },
  { id: 'wrist_curl_dumbbell', nameKey: 'exercise.wrist_curl_dumbbell', muscleId: 'forearms' },

  // --- ABDÔMEN (Abs) ---
  { id: 'abdominal_supra', nameKey: 'exercise.abdominal_supra', muscleId: 'abs' },
  { id: 'abdominal_infra', nameKey: 'exercise.abdominal_infra', muscleId: 'abs' },
  { id: 'prancha_abdominal', nameKey: 'exercise.prancha_abdominal', muscleId: 'abs' },
  { id: 'abdominal_rodinha', nameKey: 'exercise.abdominal_rodinha', muscleId: 'abs' },
  { id: 'abdominal_bicicleta', nameKey: 'exercise.abdominal_bicicleta', muscleId: 'abs' },
  { id: 'abdominal_corda', nameKey: 'exercise.abdominal_corda', muscleId: 'abs' },

  // Extras (Abs)
  { id: 'abdominal_twist', nameKey: 'exercise.abdominal_twist', muscleId: 'abs' },
  { id: 'mountain_climbers_banded', nameKey: 'exercise.mountain_climbers_banded', muscleId: 'abs' },
  { id: 'lying_knee_tucks_cable', nameKey: 'exercise.lying_knee_tucks_cable', muscleId: 'abs' },
  { id: 'decline_sit_up', nameKey: 'exercise.decline_sit_up', muscleId: 'abs' },
  { id: 'hanging_knee_raise', nameKey: 'exercise.hanging_knee_raise', muscleId: 'abs' },
  { id: 'hanging_leg_raise', nameKey: 'exercise.hanging_leg_raise', muscleId: 'abs' },
  { id: 'knee_raise', nameKey: 'exercise.knee_raise', muscleId: 'abs' },
  { id: 'oblique_leg_raise', nameKey: 'exercise.oblique_leg_raise', muscleId: 'abs' },
  { id: 'rotary_torso_machine', nameKey: 'exercise.rotary_torso_machine', muscleId: 'abs' },
  { id: 'scissor_kicks', nameKey: 'exercise.scissor_kicks', muscleId: 'abs' },
  { id: 'side_bends', nameKey: 'exercise.side_bends', muscleId: 'abs' },
  { id: 'sit_up', nameKey: 'exercise.sit_up', muscleId: 'abs' },
  { id: 'standing_abdominal_twist', nameKey: 'exercise.standing_abdominal_twist', muscleId: 'abs' },
  { id: 'windshield_wipers', nameKey: 'exercise.windshield_wipers', muscleId: 'abs' },

  // === KETTLEBELL EXERCISES ===
  { id: 'kettlebell_swing', nameKey: 'exercise.kettlebell_swing', muscleId: 'legs' },
  { id: 'kettlebell_clean', nameKey: 'exercise.kettlebell_clean', muscleId: 'shoulders' },
  { id: 'kettlebell_snatch', nameKey: 'exercise.kettlebell_snatch', muscleId: 'shoulders' },
  { id: 'kettlebell_press', nameKey: 'exercise.kettlebell_press', muscleId: 'shoulders' },
  { id: 'kettlebell_row', nameKey: 'exercise.kettlebell_row', muscleId: 'back' },
  { id: 'kettlebell_turkish_getup', nameKey: 'exercise.kettlebell_turkish_getup', muscleId: 'abs' },
  { id: 'kettlebell_windmill', nameKey: 'exercise.kettlebell_windmill', muscleId: 'abs' },
  { id: 'kettlebell_goblet_squat', nameKey: 'exercise.kettlebell_goblet_squat', muscleId: 'legs' },
  { id: 'kettlebell_thruster', nameKey: 'exercise.kettlebell_thruster', muscleId: 'legs' },
  { id: 'kettlebell_front_squat', nameKey: 'exercise.kettlebell_front_squat', muscleId: 'legs' },
  {
    id: 'kettlebell_single_leg_deadlift',
    nameKey: 'exercise.kettlebell_single_leg_deadlift',
    muscleId: 'legs',
  },
  { id: 'kettlebell_figure_8', nameKey: 'exercise.kettlebell_figure_8', muscleId: 'abs' },
  {
    id: 'kettlebell_sumo_high_pull',
    nameKey: 'exercise.kettlebell_sumo_high_pull',
    muscleId: 'shoulders',
  },
  { id: 'kettlebell_push_press', nameKey: 'exercise.kettlebell_push_press', muscleId: 'shoulders' },
  { id: 'kettlebell_jerk', nameKey: 'exercise.kettlebell_jerk', muscleId: 'shoulders' },
  {
    id: 'kettlebell_arnold_press',
    nameKey: 'exercise.kettlebell_arnold_press',
    muscleId: 'shoulders',
  },
  { id: 'kettlebell_floor_press', nameKey: 'exercise.kettlebell_floor_press', muscleId: 'chest' },
  { id: 'kettlebell_pistol_squat', nameKey: 'exercise.kettlebell_pistol_squat', muscleId: 'legs' },
  {
    id: 'kettlebell_overhead_squat',
    nameKey: 'exercise.kettlebell_overhead_squat',
    muscleId: 'legs',
  },
  { id: 'kettlebell_clean_jerk', nameKey: 'exercise.kettlebell_clean_jerk', muscleId: 'shoulders' },
  {
    id: 'kettlebell_military_press',
    nameKey: 'exercise.kettlebell_military_press',
    muscleId: 'shoulders',
  },

  // === SQUAT VARIATIONS ===
  { id: 'goblet_squat', nameKey: 'exercise.goblet_squat', muscleId: 'legs' },
  { id: 'box_squat', nameKey: 'exercise.box_squat', muscleId: 'legs' },
  { id: 'overhead_squat', nameKey: 'exercise.overhead_squat', muscleId: 'legs' },
  { id: 'jefferson_squat', nameKey: 'exercise.jefferson_squat', muscleId: 'legs' },
  { id: 'jump_squat', nameKey: 'exercise.jump_squat', muscleId: 'legs' },
  { id: 'single_leg_squat', nameKey: 'exercise.single_leg_squat', muscleId: 'legs' },
  { id: 'pistol_squat', nameKey: 'exercise.pistol_squat', muscleId: 'legs' },
  { id: 'plie_squat', nameKey: 'exercise.plie_squat', muscleId: 'legs' },
  { id: 'split_squat_halteres', nameKey: 'exercise.split_squat_halteres', muscleId: 'legs' },

  // === DEADLIFT VARIATIONS ===
  { id: 'trap_bar_deadlift', nameKey: 'exercise.trap_bar_deadlift', muscleId: 'back' },
  { id: 'rack_pulls', nameKey: 'exercise.rack_pulls', muscleId: 'back' },
  { id: 'deficit_deadlift', nameKey: 'exercise.deficit_deadlift', muscleId: 'back' },
  { id: 'snatch_deadlift', nameKey: 'exercise.snatch_deadlift', muscleId: 'back' },
  { id: 'clean_deadlift', nameKey: 'exercise.clean_deadlift', muscleId: 'back' },
  { id: 'stiff_halteres', nameKey: 'exercise.stiff_halteres', muscleId: 'legs' },

  // === BENCH PRESS VARIATIONS ===
  { id: 'floor_press', nameKey: 'exercise.floor_press', muscleId: 'chest' },
  { id: 'board_press', nameKey: 'exercise.board_press', muscleId: 'chest' },
  { id: 'supino_pegada_larga', nameKey: 'exercise.supino_pegada_larga', muscleId: 'chest' },
  { id: 'supino_fechado_halteres', nameKey: 'exercise.supino_fechado_halteres', muscleId: 'chest' },

  // === ROW VARIATIONS ===
  { id: 'remada_curvada_halteres', nameKey: 'exercise.remada_curvada_halteres', muscleId: 'back' },
  { id: 'remada_curvada_supinada', nameKey: 'exercise.remada_curvada_supinada', muscleId: 'back' },
  { id: 'remada_landmine', nameKey: 'exercise.remada_landmine', muscleId: 'back' },
  {
    id: 'remada_landmine_unilateral',
    nameKey: 'exercise.remada_landmine_unilateral',
    muscleId: 'back',
  },
  { id: 'suspended_row', nameKey: 'exercise.suspended_row', muscleId: 'back' },
  { id: 'renegade_row', nameKey: 'exercise.renegade_row', muscleId: 'back' },
  { id: 'shotgun_row', nameKey: 'exercise.shotgun_row', muscleId: 'back' },

  // === PULL-UP VARIATIONS ===
  { id: 'chin_up', nameKey: 'exercise.chin_up', muscleId: 'back' },
  { id: 'muscle_up', nameKey: 'exercise.muscle_up', muscleId: 'back' },
  { id: 'barra_fixa_assistida', nameKey: 'exercise.barra_fixa_assistida', muscleId: 'back' },
  { id: 'barra_fixa_pesada', nameKey: 'exercise.barra_fixa_pesada', muscleId: 'back' },
  { id: 'scapular_pull_up', nameKey: 'exercise.scapular_pull_up', muscleId: 'back' },
  { id: 'puxada_fechada', nameKey: 'exercise.puxada_fechada', muscleId: 'back' },
  { id: 'puxada_unilateral', nameKey: 'exercise.puxada_unilateral', muscleId: 'back' },
  { id: 'puxada_supinada', nameKey: 'exercise.puxada_supinada', muscleId: 'back' },

  // === GLUTE/HIP EXERCISES ===
  { id: 'glute_kickback', nameKey: 'exercise.glute_kickback', muscleId: 'legs' },
  { id: 'glute_ham_raise', nameKey: 'exercise.glute_ham_raise', muscleId: 'legs' },
  {
    id: 'elevacao_pelvica_unilateral',
    nameKey: 'exercise.elevacao_pelvica_unilateral',
    muscleId: 'legs',
  },
  { id: 'pull_through', nameKey: 'exercise.pull_through', muscleId: 'legs' },
  { id: 'reverse_hyperextension', nameKey: 'exercise.reverse_hyperextension', muscleId: 'legs' },
  { id: 'hip_thrust', nameKey: 'exercise.hip_thrust', muscleId: 'legs' },
  { id: 'kickback_polia', nameKey: 'exercise.kickback_polia', muscleId: 'legs' },

  // === SHOULDER VARIATIONS ===
  {
    id: 'desenvolvimento_militar',
    nameKey: 'exercise.desenvolvimento_militar',
    muscleId: 'shoulders',
  },
  {
    id: 'desenvolvimento_sentado',
    nameKey: 'exercise.desenvolvimento_sentado',
    muscleId: 'shoulders',
  },
  { id: 'desenvolvimento_smith', nameKey: 'exercise.desenvolvimento_smith', muscleId: 'shoulders' },
  { id: 'bradford_press', nameKey: 'exercise.bradford_press', muscleId: 'shoulders' },
  { id: 'bent_press', nameKey: 'exercise.bent_press', muscleId: 'shoulders' },
  { id: 'push_press', nameKey: 'exercise.push_press', muscleId: 'shoulders' },
  {
    id: 'elevacao_lateral_sentada',
    nameKey: 'exercise.elevacao_lateral_sentada',
    muscleId: 'shoulders',
  },
  {
    id: 'elevacao_posterior_sentado',
    nameKey: 'exercise.elevacao_posterior_sentado',
    muscleId: 'shoulders',
  },
  { id: 'encolhimento_halteres', nameKey: 'exercise.encolhimento_halteres', muscleId: 'shoulders' },
  { id: 'encolhimento_polia', nameKey: 'exercise.encolhimento_polia', muscleId: 'shoulders' },
  { id: 'remada_alta_halteres', nameKey: 'exercise.remada_alta_halteres', muscleId: 'shoulders' },
  { id: 'scaption', nameKey: 'exercise.scaption', muscleId: 'shoulders' },
  { id: 'cuban_press', nameKey: 'exercise.cuban_press', muscleId: 'shoulders' },

  // === BICEPS VARIATIONS ===
  { id: 'rosca_alternada', nameKey: 'exercise.rosca_alternada', muscleId: 'biceps' },
  {
    id: 'rosca_martelo_alternada',
    nameKey: 'exercise.rosca_martelo_alternada',
    muscleId: 'biceps',
  },
  {
    id: 'rosca_martelo_inclinada',
    nameKey: 'exercise.rosca_martelo_inclinada',
    muscleId: 'biceps',
  },
  { id: 'drag_curl', nameKey: 'exercise.drag_curl', muscleId: 'biceps' },
  { id: 'spider_curl', nameKey: 'exercise.spider_curl', muscleId: 'biceps' },
  { id: 'zottman_curl', nameKey: 'exercise.zottman_curl', muscleId: 'biceps' },
  { id: 'rosca_scott_halteres', nameKey: 'exercise.rosca_scott_halteres', muscleId: 'biceps' },
  { id: 'rosca_scott_polia', nameKey: 'exercise.rosca_scott_polia', muscleId: 'biceps' },
  { id: 'rosca_inversa_polia', nameKey: 'exercise.rosca_inversa_polia', muscleId: 'biceps' },
  { id: 'rosca_maquina', nameKey: 'exercise.rosca_maquina', muscleId: 'biceps' },
  {
    id: 'rosca_concentrada_em_pe',
    nameKey: 'exercise.rosca_concentrada_em_pe',
    muscleId: 'biceps',
  },
  { id: 'rosca_unilateral_polia', nameKey: 'exercise.rosca_unilateral_polia', muscleId: 'biceps' },
  { id: 'rosca_pegada_larga', nameKey: 'exercise.rosca_pegada_larga', muscleId: 'biceps' },
  { id: 'rosca_pegada_fechada', nameKey: 'exercise.rosca_pegada_fechada', muscleId: 'biceps' },

  // === TRICEPS VARIATIONS ===
  { id: 'jm_press', nameKey: 'exercise.jm_press', muscleId: 'triceps' },
  { id: 'tate_press', nameKey: 'exercise.tate_press', muscleId: 'triceps' },
  { id: 'triceps_corda_overhead', nameKey: 'exercise.triceps_corda_overhead', muscleId: 'triceps' },
  { id: 'triceps_v_bar', nameKey: 'exercise.triceps_v_bar', muscleId: 'triceps' },
  { id: 'triceps_maquina', nameKey: 'exercise.triceps_maquina', muscleId: 'triceps' },
  { id: 'mergulho_triceps', nameKey: 'exercise.mergulho_triceps', muscleId: 'triceps' },
  { id: 'triceps_supinado_polia', nameKey: 'exercise.triceps_supinado_polia', muscleId: 'triceps' },
  {
    id: 'triceps_unilateral_polia',
    nameKey: 'exercise.triceps_unilateral_polia',
    muscleId: 'triceps',
  },
  {
    id: 'triceps_frances_halteres',
    nameKey: 'exercise.triceps_frances_halteres',
    muscleId: 'triceps',
  },
  { id: 'triceps_overhead_barra', nameKey: 'exercise.triceps_overhead_barra', muscleId: 'triceps' },

  // === ABS/CORE VARIATIONS ===
  { id: 'dead_bug', nameKey: 'exercise.dead_bug', muscleId: 'abs' },
  { id: 'flutter_kicks', nameKey: 'exercise.flutter_kicks', muscleId: 'abs' },
  { id: 'stomach_vacuum', nameKey: 'exercise.stomach_vacuum', muscleId: 'abs' },
  { id: 'hanging_pike', nameKey: 'exercise.hanging_pike', muscleId: 'abs' },
  { id: 'toe_touch', nameKey: 'exercise.toe_touch', muscleId: 'abs' },
  { id: 'abdominal_maquina', nameKey: 'exercise.abdominal_maquina', muscleId: 'abs' },
  { id: 'abdominal_obliquo', nameKey: 'exercise.abdominal_obliquo', muscleId: 'abs' },
  { id: 'abdominal_bola', nameKey: 'exercise.abdominal_bola', muscleId: 'abs' },
  { id: 'wood_chop', nameKey: 'exercise.wood_chop', muscleId: 'abs' },
  { id: 'pallof_press', nameKey: 'exercise.pallof_press', muscleId: 'abs' },
  { id: 'plate_twist', nameKey: 'exercise.plate_twist', muscleId: 'abs' },

  // === OLYMPIC LIFTS ===
  { id: 'clean', nameKey: 'exercise.clean', muscleId: 'legs' },
  { id: 'clean_and_jerk', nameKey: 'exercise.clean_and_jerk', muscleId: 'legs' },
  { id: 'clean_and_press', nameKey: 'exercise.clean_and_press', muscleId: 'shoulders' },
  { id: 'snatch', nameKey: 'exercise.snatch', muscleId: 'legs' },
  { id: 'power_clean', nameKey: 'exercise.power_clean', muscleId: 'legs' },
  { id: 'power_snatch', nameKey: 'exercise.power_snatch', muscleId: 'legs' },
  { id: 'hang_clean', nameKey: 'exercise.hang_clean', muscleId: 'legs' },
  { id: 'hang_snatch', nameKey: 'exercise.hang_snatch', muscleId: 'legs' },
  { id: 'split_jerk', nameKey: 'exercise.split_jerk', muscleId: 'shoulders' },
  { id: 'power_jerk', nameKey: 'exercise.power_jerk', muscleId: 'shoulders' },
  { id: 'clean_pull', nameKey: 'exercise.clean_pull', muscleId: 'back' },
  { id: 'snatch_pull', nameKey: 'exercise.snatch_pull', muscleId: 'back' },

  // === FUNCTIONAL/COMPOUND ===
  { id: 'battle_ropes', nameKey: 'exercise.battle_ropes', muscleId: 'shoulders' },
  { id: 'farmers_walk', nameKey: 'exercise.farmers_walk', muscleId: 'forearms' },
  { id: 'sled_push', nameKey: 'exercise.sled_push', muscleId: 'legs' },
  { id: 'tire_flip', nameKey: 'exercise.tire_flip', muscleId: 'legs' },
  { id: 'superman', nameKey: 'exercise.superman', muscleId: 'back' },
  { id: 'inchworm', nameKey: 'exercise.inchworm', muscleId: 'abs' },
  { id: 'prowler_push', nameKey: 'exercise.prowler_push', muscleId: 'legs' },
  { id: 'yoke_walk', nameKey: 'exercise.yoke_walk', muscleId: 'legs' },

  // === MACHINE EXERCISES ===
  { id: 'abdutora', nameKey: 'exercise.abdutora', muscleId: 'legs' },
  { id: 'adutora', nameKey: 'exercise.adutora', muscleId: 'legs' },
  { id: 'mergulho_maquina', nameKey: 'exercise.mergulho_maquina', muscleId: 'triceps' },
  { id: 'flexora_em_pe', nameKey: 'exercise.flexora_em_pe', muscleId: 'legs' },
  { id: 'extensora_unilateral', nameKey: 'exercise.extensora_unilateral', muscleId: 'legs' },
  {
    id: 'supino_declinado_leverage',
    nameKey: 'exercise.supino_declinado_leverage',
    muscleId: 'chest',
  },

  // === PUSH-UP VARIATIONS ===
  { id: 'flexao_inclinada', nameKey: 'exercise.flexao_inclinada', muscleId: 'chest' },
  { id: 'flexao_pliometrica', nameKey: 'exercise.flexao_pliometrica', muscleId: 'chest' },
  { id: 'flexao_unilateral', nameKey: 'exercise.flexao_unilateral', muscleId: 'chest' },
  { id: 'flexao_aberta', nameKey: 'exercise.flexao_aberta', muscleId: 'chest' },
  { id: 'flexao_fechada_triceps', nameKey: 'exercise.flexao_fechada_triceps', muscleId: 'triceps' },
  { id: 'flexao_suspensa', nameKey: 'exercise.flexao_suspensa', muscleId: 'chest' },

  // === CALF VARIATIONS ===
  { id: 'panturrilha_halteres', nameKey: 'exercise.panturrilha_halteres', muscleId: 'calves' },
  { id: 'panturrilha_smith', nameKey: 'exercise.panturrilha_smith', muscleId: 'calves' },
  { id: 'panturrilha_rocking', nameKey: 'exercise.panturrilha_rocking', muscleId: 'calves' },

  // === LUNGE VARIATIONS ===
  { id: 'afundo_reverso_halteres', nameKey: 'exercise.afundo_reverso_halteres', muscleId: 'legs' },
  { id: 'afundo_cruzado', nameKey: 'exercise.afundo_cruzado', muscleId: 'legs' },
  { id: 'afundo_caminhada', nameKey: 'exercise.afundo_caminhada', muscleId: 'legs' },
  { id: 'afundo_elevado', nameKey: 'exercise.afundo_elevado', muscleId: 'legs' },

  // === TRAP/SHRUG VARIATIONS ===
  { id: 'band_pull_apart', nameKey: 'exercise.band_pull_apart', muscleId: 'shoulders' },
  { id: 'clean_shrug', nameKey: 'exercise.clean_shrug', muscleId: 'shoulders' },
  { id: 'snatch_shrug', nameKey: 'exercise.snatch_shrug', muscleId: 'shoulders' },
  { id: 'encolhimento_atras', nameKey: 'exercise.encolhimento_atras', muscleId: 'shoulders' },

  // === ROTATION/STABILITY ===
  { id: 'rotacao_externa', nameKey: 'exercise.rotacao_externa', muscleId: 'shoulders' },
  { id: 'rotacao_externa_polia', nameKey: 'exercise.rotacao_externa_polia', muscleId: 'shoulders' },
  { id: 'landmine_180', nameKey: 'exercise.landmine_180', muscleId: 'abs' },
];
