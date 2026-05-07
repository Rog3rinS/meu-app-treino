import type { ImageSourcePropType } from 'react-native';
import { EXERCISE_IMAGE_REQUIRES } from './exerciseImages.generated';

/**
 * Normalize a string for comparison (removes spaces, underscores, converts to lowercase)
 */
function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[_\-\s]+/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Some exercise IDs are effectively duplicates (or legacy variants) in the app's catalog.
 * We keep the IDs for backward compatibility (saved routines/history), but re-use
 * the same underlying images.
 */
const EXERCISE_ID_ALIASES: Record<string, string> = {
  // Catalog duplicates / variants
  step_up_barbell: 'step_up',
  step_up_sideways: 'step_up',
  lunge_barbell: 'avanco',
  dumbbell_floor_fly: 'crucifixo_reto',
  rosca_scott: 'preacher_curl_incline_bench',
  machine_row_seated: 'remada_baixa',
  row_resistance_band: 'remada_baixa',
  puxada_frente: 'puxada_alta',
  side_lunge: 'afundo',
  triceps_kickback_resistance_band: 'triceps_coice',
  triceps_kickback_cable: 'triceps_coice',
  upright_row_resistance_band: 'remada_alta',
  back_extension_bench: 'hiperextensao_lombar',
  back_extension_seated: 'hiperextensao_lombar',

  // Missing/variant images: reuse best available match
  barra_fixa_assistida: 'barra_assistida',
  pull_up_neutral_grip: 'barra_fixa',
  shoulder_press_cable_seated: 'desenvolvimento_polia_sentado',
  reverse_fly_band: 'crucifixo_inverso',
  good_morning_banded: 'good_morning',
  side_bends: 'side_bend_barra',
  standing_abdominal_twist: 'torso_rotation',
  rotary_torso_machine: 'torso_rotation',
  oblique_leg_raise: 'hanging_leg_raise',
  lying_knee_tucks_cable: 'knee_raise',
  windshield_wipers: 'hanging_leg_raise',
  skull_crusher_dumbbell: 'triceps_testa',
  triceps_frances_halteres: 'triceps_em_pe_halteres',
  wrist_extension_band: 'extensao_punho',
  wrist_curl_hammer_grip: 'flexao_punho',
  reverse_wrist_curl_standing: 'extensao_punho',

  // Bench press / push-up variants
  board_press: 'supino_reto',
  floor_press: 'supino_reto',
  supino_pegada_larga: 'supino_reto',
  supino_fechado_halteres: 'supino_fechado',
  flexao_fechada_triceps: 'flexao_braco',

  // Hip thrust naming variants
  hip_thrust: 'elevacao_pelvica',

  // Close-grip curl naming variants
  rosca_pegada_fechada: 'rosca_direta',

  // When in doubt, use the kettlebell pistol squat images
  pistol_squat: 'kettlebell_pistol_squat',

  // Legacy/duplicate catalog IDs
  goblet_squat: 'kettlebell_goblet_squat',
  plie_squat: 'agachamento_sumo',
  kickback_polia: 'coice_polia',
  abdutora: 'abducao_quadril',

  // Dumbbell deadlift has no dedicated folder; reuse stiff-legged DB deadlift.
  deadlift_dumbbell: 'stiff_halteres',

  // Sit-up variant doesn't have a dedicated folder
  decline_sit_up: 'sit_up',

  // Knee raise variants
  hanging_knee_raise: 'knee_raise',
};

function resolveExerciseIdAlias(exerciseId: string): string {
  let current = String(exerciseId || '').trim();
  const seen = new Set<string>();

  while (EXERCISE_ID_ALIASES[current] && !seen.has(current)) {
    seen.add(current);
    current = EXERCISE_ID_ALIASES[current];
  }

  return current;
}

/**
 * Map of normalized folder names to exercise IDs
 * This helps bridge between the exercise folder names and our internal IDs
 */
const FOLDER_TO_EXERCISE_ID_MAP: Record<string, string> = {
  // === AUTO-GENERATED HIGH CONFIDENCE MATCHES ===
  '34situp': 'sit_up',
  alternateinclinedumbbellcurl: 'incline_dumbbell_curl',
  bandgoodmorning: 'good_morning',
  bandgoodmorningpullthrough: 'good_morning',
  barbellstepups: 'step_up',
  crucifix: 'crucifixo_reto',
  donkeycalfraises: 'donkey_calf_raise',
  dumbbellstepups: 'step_up',
  facepull: 'face_pull',
  fingercurls: 'finger_curl',
  flexorinclinedumbbellcurls: 'incline_dumbbell_curl',
  frogsitups: 'sit_up',
  goodmorning: 'good_morning',
  goodmorningoffpins: 'good_morning',
  hangingbargoodmorning: 'good_morning',
  hanginglegraise: 'hanging_leg_raise',
  highcablecurls: 'high_cable_curl',
  inclinecableflye: 'incline_cable_fly',
  inclinedumbbellcurl: 'incline_dumbbell_curl',
  invertedrow: 'inverted_row',
  invertedrowwithstraps: 'inverted_row',
  jackknifesitup: 'sit_up',
  jandasitup: 'sit_up',
  legpress: 'leg_press',
  leverageinclinechestpress: 'incline_chest_press',
  mountainclimbers: 'mountain_climbers_banded',
  narrowstancelegpress: 'leg_press',
  presssitup: 'sit_up',
  romaniandeadlift: 'romanian_deadlift_dumbbell',
  scissorkick: 'scissor_kicks',
  seatedgoodmornings: 'good_morning_seated',
  situp: 'sit_up',
  smithmachinelegpress: 'leg_press',
  standingbarbellcalfraise: 'standing_barbell_calf_raise',
  stepupwithkneeraise: 'step_up',
  stifflegbarbellgoodmorning: 'good_morning',
  zerchersquats: 'zercher_squat',

  // === CHEST EXERCISES ===
  barbellbenchpressmediumgrip: 'supino_reto',
  dumbbellbenchpress: 'supino_reto_halteres',
  barbellinclinebenchpressmediumgrip: 'supino_inclinado',
  inclinedumbbellpress: 'supino_inclinado_halteres',
  declinebarbellbenchpress: 'supino_declinado',
  declinedumbbellbenchpress: 'decline_dumbbell_press',
  dumbbellflyes: 'crucifixo_reto',
  inclinedumbbellflyes: 'crucifixo_inclinado',
  declinedumbbellflyes: 'decline_fly',
  cablecrossover: 'crossover_polia',
  pushups: 'flexao_braco',
  declinepushup: 'flexao_declinada',
  dipschestversion: 'mergulho_paralelas',
  bentarmdumbbellpullover: 'pullover_haltere',
  leveragechestpress: 'supino_maquina',
  machinebenchpress: 'supino_maquina',
  chestpress: 'supino_maquina',
  inclinechestpress: 'incline_chest_press',
  pushupswithfeetonanexerciseball: 'push_up_exercise_ball',

  // Pec deck / butterfly machine
  butterfly: 'voador_peitoral',

  // Resistance band chest press (best available match)
  benchpresswithbands: 'chest_press_resistance_band',

  // === BACK EXERCISES ===
  bentoverbarbellrow: 'remada_curvada',
  pullups: 'barra_fixa',
  widegriplatpulldown: 'puxada_alta',
  seatedcablerows: 'remada_baixa',
  onearmdumbbellrow: 'remada_unilateral',
  tbarrowwithhandle: 'remada_cavalinho',
  hyperextensionsbackextensions: 'hiperextensao_lombar',
  straightarmpulldown: 'pulldown_polia',
  cabledeadlifts: 'deadlift_cable',
  romaniandeadliftdumbbell: 'romanian_deadlift_dumbbell',
  dumbbellinclinerow: 'incline_dumbbell_row',
  widegrippullups: 'pull_up_wide_grip',
  sumodeadlift: 'deadlift_sumo',

  // === SHOULDERS ===
  barbellshoulderpress: 'desenvolvimento',
  dumbbellshoulderpress: 'desenvolvimento_halteres',
  arnolddumbbellpress: 'desenvolvimento_arnold',
  sidelateralraise: 'elevacao_lateral',
  frontdumbbellraise: 'elevacao_frontal_halteres',
  frontplateraise: 'elevacao_frontal',
  barbellfrontraise: 'elevacao_frontal',
  reverseflyes: 'crucifixo_inverso',
  reversemachineflyes: 'crucifixo_inverso_maquina',
  barbellshrug: 'encolhimento_ombros',
  uprightbarbellrow: 'remada_alta',

  // === LEGS ===
  barbellsquat: 'agachamento_livre',
  barbelldeadlift: 'levantamento_terra',
  frontbarbellsquat: 'agachamento_frontal',
  hacksquat: 'agachamento_hack',
  legextensions: 'extensora',
  lyinglegcurls: 'flexora_deitada',
  seatedlegcurl: 'flexora_sentada',
  dumbbelllunges: 'afundo',
  barbellunge: 'avanco',
  barbellwalkinglunge: 'avanco',
  barbellhipthrust: 'elevacao_pelvica',
  barbellglutebridge: 'elevacao_pelvica',
  smithmachinesquat: 'agachamento_livre',
  bodyweightsquat: 'agachamento_livre',
  splitsquats: 'agachamento_bulgaro',
  dumbbellsquat: 'agachamento_livre',

  // Side/lateral lunge has no dedicated folder; keep as alias in EXERCISE_ID_ALIASES

  // Step-up variants are handled via EXERCISE_ID_ALIASES

  // === CALVES ===
  standingcalfraises: 'panturrilha_em_pe',
  seatedcalfraise: 'panturrilha_sentado',
  calfpressonthelegpressmachine: 'panturrilha_leg_press',
  calfpress: 'panturrilha_leg_press',
  donkeycalfraise: 'donkey_calf_raise',
  barbellseatedcalfraise: 'seated_barbell_calf_raise',
  dumbbellseatedonelegcalfraise: 'seated_dumbbell_calf_raise',
  calfraiseswithbands: 'calf_raise_band',

  // === BICEPS ===
  barbellcurl: 'rosca_direta',
  dumbbellbicepcurl: 'rosca_direta_halteres',
  ezbarcurl: 'rosca_direta',
  hammercurls: 'rosca_martelo',
  concentrationcurls: 'rosca_concentrada',
  cablehammercurlsropeattachment: 'rosca_polia',
  standingbicepscablecurl: 'rosca_polia',

  // === TRICEPS ===
  tricepspushdown: 'triceps_barra',
  tricepspushdownropeattachment: 'triceps_corda',
  ezbarskullcrusher: 'triceps_testa',
  tricepdumbbellkickback: 'triceps_coice',
  benchdips: 'mergulho_banco',
  closegripbarbellbenchpress: 'supino_fechado',
  lyingtricepspress: 'triceps_frances',
  overheadtriceps: 'overhead_triceps_extension_dumbbell_seated',
  lyingdumbbelltricepextension: 'triceps_extension_dumbbell',
  standingonearmdumbbelltricepsextension: 'one_arm_overhead_triceps_extension',
  cabletricepspushdown: 'triceps_barra',

  // === ABS ===
  crunches: 'abdominal_supra',
  reversecrunch: 'abdominal_infra',
  plank: 'prancha_abdominal',
  abroller: 'abdominal_rodinha',
  cablecrunch: 'abdominal_corda',
  russiantwist: 'abdominal_twist',
  // Knee raise (best available folder)
  kneehipraiseonparallelbars: 'knee_raise',
  scissorkicks: 'scissor_kicks',
  abdominaltwist: 'abdominal_twist',
  bandedmountainclimbers: 'mountain_climbers_banded',

  // Bicycle crunch
  bicycling: 'abdominal_bicicleta',

  // Preacher curl on incline bench
  // NOTE: We intentionally keep rosca_scott mapped to the same folder via alias.
  preachercurl: 'preacher_curl_incline_bench',

  // === FOREARMS ===
  palmsupbarbellwristcurloverabench: 'flexao_punho',
  palmsdownbarbellwristcurloverabench: 'extensao_punho',
  palmsupdumbbellwristcurloverabench: 'wrist_curl_dumbbell',
  palmsdowndumbbellwristcurloverabench: 'extensao_punho',
  barbellwristcurls: 'flexao_punho',
  barbellreversewristcurls: 'extensao_punho',
  wristcurl: 'flexao_punho',
  cablewristcurl: 'wrist_curl_cable',
  fingercurl: 'finger_curl',

  // === KETTLEBELL EXERCISES ===
  advancedkettlebellwindmill: 'kettlebell_windmill',
  alternatingkettlebellpress: 'kettlebell_press',
  alternatingkettlebellrow: 'kettlebell_row',
  doublekettlebellalternatinghangclean: 'kettlebell_clean',
  doublekettlebelljerk: 'kettlebell_jerk',
  doublekettlebellpushpress: 'kettlebell_push_press',
  doublekettlebellsnatch: 'kettlebell_snatch',
  doublekettlebellwindmill: 'kettlebell_windmill',
  frontsquatswithtwokettlebells: 'kettlebell_front_squat',
  kettlebellarnoldpress: 'kettlebell_arnold_press',
  kettlebelldeadclean: 'kettlebell_clean',
  kettlebellfigure8: 'kettlebell_figure_8',
  kettlebellhangclean: 'kettlebell_clean',
  kettlebelloneleggeddeadlift: 'kettlebell_single_leg_deadlift',
  kettlebellpassbetweenthelegs: 'kettlebell_pass_through',
  kettlebellpirateships: 'kettlebell_swing',
  kettlebellpistolsquat: 'kettlebell_pistol_squat',
  kettlebellseatedpress: 'kettlebell_press',
  kettlebellseesawpress: 'kettlebell_press',
  kettlebellsumohighpull: 'kettlebell_sumo_high_pull',
  kettlebellthruster: 'kettlebell_thruster',
  kettlebellturkishgetuplungestyle: 'kettlebell_turkish_getup',
  kettlebellturkishgetupsquatstyle: 'kettlebell_turkish_getup',
  kettlebellwindmill: 'kettlebell_windmill',
  onearmkettlebellclean: 'kettlebell_clean',
  onearmkettlebellcleanandjerk: 'kettlebell_clean_jerk',
  onearmkettlebellfloorpress: 'kettlebell_floor_press',
  onearmkettlebelljerk: 'kettlebell_jerk',
  onearmkettlebellmilitarypresstoTheside: 'kettlebell_military_press',
  onearmkettlebellparapress: 'kettlebell_press',
  onearmkettlebellpushpress: 'kettlebell_push_press',
  onearmkettlebellrow: 'kettlebell_row',
  onearmkettlebellsnatch: 'kettlebell_snatch',
  onearmkettlebellsplitjerk: 'kettlebell_jerk',
  onearmkettlebellsplitsnatch: 'kettlebell_snatch',
  onearmkettlebellswings: 'kettlebell_swing',
  onearmoverheadkettlebellsquats: 'kettlebell_overhead_squat',
  twoarmkettlebellclean: 'kettlebell_clean',
  twoarmkettlebelljerk: 'kettlebell_jerk',
  twoarmkettlebellmilitarypress: 'kettlebell_military_press',
  twoarmkettlebellrow: 'kettlebell_row',
  plyokettlebellpushups: 'kettlebell_pushup',

  // === BENCH PRESS VARIATIONS ===
  benchpresspowerlifting: 'supino_reto',
  benchpresswithchains: 'supino_reto',
  widegripbarbellbenchpress: 'supino_reto',
  widegripdeclinebarbellbenchpress: 'supino_declinado',
  boardpress: 'supino_reto',
  reversebandbenchpress: 'supino_reto',
  floorpress: 'supino_reto',
  floorpresswithchains: 'supino_reto',
  closegripdumbbellpress: 'supino_fechado',
  closegripezbarcurl: 'rosca_direta',
  closegripstandingbarbellcurl: 'rosca_direta',

  // === SQUAT VARIATIONS ===
  barbellhacksquat: 'hack_squat_barra',
  boxsquat: 'box_squat',
  boxsquatwithbands: 'box_squat_bands',
  boxsquatwithchains: 'box_squat_chains',
  chairsquat: 'chair_squat',
  frankensteinsquat: 'frankenstein_squat',
  freehandjumpsquat: 'jump_squat',
  frontsquatcleangrip: 'agachamento_frontal',
  gobletsquat: 'kettlebell_goblet_squat',
  jeffersonsquats: 'jefferson_squat',
  kneelingjumpsquat: 'kneeling_jump_squat',
  kneelingsquat: 'kneeling_squat',
  narrowstancesquats: 'agachamento_pegada_fechada',
  olympicsquat: 'agachamento_olimpico',
  onelegbarbellsquat: 'single_leg_squat',
  overheadsquat: 'overhead_squat',
  reversebandpowersquat: 'agachamento_reverse_band',
  sitsquats: 'sit_squat',
  speedboxsquat: 'speed_box_squat',
  speedsquats: 'speed_squat',
  squatswithbands: 'agachamento_bands',
  squatwithbands: 'agachamento_bands',
  squatwithchains: 'agachamento_chains',
  weightedjumpsquat: 'weighted_jump_squat',
  weightedsquat: 'agachamento_pesado',
  widestancebarbellsquat: 'agachamento_sumô',
  barbellsidesplitsquat: 'split_squat_barra',
  barbellsquattoabench: 'box_squat',
  pliedumbbellsquat: 'agachamento_sumo',
  dumbbellsquattoabench: 'box_squat_halteres',

  // === DEADLIFT VARIATIONS ===
  axledeadlift: 'axle_deadlift',
  cleandeadlift: 'clean_deadlift',
  deadliftwithbands: 'deadlift_resistance_band',
  deadliftwithchains: 'deadlift_chains',
  deficitdeadlift: 'deficit_deadlift',
  leveragedeadlift: 'leverage_deadlift',
  rackpulls: 'rack_pulls',
  rackpullwithbands: 'rack_pulls_bands',
  reversebanddeadlift: 'deadlift_reverse_band',
  reversebandsumodeasdlift: 'sumo_deadlift_reverse_band',
  rickshawdeadlift: 'rickshaw_deadlift',
  romaniandeadliftfromdeficit: 'stiff_deficit',
  snatchdeadlift: 'snatch_deadlift',
  stiffleggedbarbelldeadlift: 'stiff',
  stiffleggeddumbbelldeadlift: 'stiff_halteres',
  sumodeasdliftwithbands: 'sumo_deadlift_bands',
  sumodeasdliftwithchains: 'sumo_deadlift_chains',
  trapbardeadlift: 'trap_bar_deadlift',

  // === CORE/ABS EXERCISES ===
  abcrunchmachine: 'abdominal_maquina',
  barbellabrollout: 'abdominal_rodinha',
  barbellabrolloutonknees: 'abdominal_rodinha',
  barbellrolloutfrombench: 'abdominal_rodinha',
  barbellsidebend: 'side_bend_barra',
  bosuballcablecrunchWithsidebends: 'bosu_ball_crunch',
  bottomsup: 'bottoms_up',
  'cablereversecrun ch': 'abdominal_infra_polia',
  cablerussiantwists: 'russian_twist_polia',
  cableseatedcrunch: 'abdominal_sentado_polia',
  cocoons: 'cocoons',
  crossbodycrunch: 'cross_body_crunch',
  crunchhandsoverhead: 'abdominal_maos_acima',
  crunchlegsonexerciseball: 'abdominal_bola',
  deadbug: 'dead_bug',
  declinecrunch: 'abdominal_declinado',
  declineobliquecrunch: 'abdominal_obliquo_declinado',
  declinereversecrunch: 'abdominal_infra_declinado',
  dumbbellsidebend: 'side_bend_halteres',
  exerciseballcrunch: 'abdominal_bola',
  exerciseballpullin: 'pull_in_bola',
  flatbenchlegpullin: 'leg_pull_in',
  flatbenchlyinglegraise: 'elevacao_pernas_deitado',
  flutterkicks: 'flutter_kicks',
  gorillachincrunch: 'gorilla_chin_crunch',
  hangingpike: 'hanging_pike',
  kneelingarmdrill: 'kneeling_arm_drill',
  kneelingcablecrunchwithalternatingobliquetwists: 'abdominal_polia_obliquo',
  kneelinghipflexor: 'kneeling_hip_flexor',
  legpullin: 'leg_pull_in',
  obliquecrunches: 'abdominal_obliquo',
  obliquecrunchesonthefloor: 'abdominal_obliquo',
  platetwist: 'plate_twist',
  seatedbarbelltwist: 'seated_barbell_twist',
  seatedflatbenchlegpullin: 'leg_pull_in_sentado',
  seatedlegtucks: 'seated_leg_tucks',
  sidejackknife: 'side_jackknife',
  spellcaster: 'spell_caster',
  standingcablewoodchop: 'wood_chop',
  standingcablelift: 'cable_lift',
  standingropecrunch: 'abdominal_corda_em_pe',
  stomachvacuum: 'stomach_vacuum',
  suspendedfallout: 'suspended_fallout',
  suspendedreversecrunch: 'suspended_reverse_crunch',
  standingtoetouches: 'toe_touch',
  torsorotation: 'torso_rotation',
  tuckcrunch: 'tuck_crunch',
  weightedcrunches: 'abdominal_pesado',
  weightedsitupswithbands: 'sit_up_pesado',

  // === GLUTE/HIP EXERCISES ===
  glutekickback: 'glute_kickback',
  glutehamraise: 'glute_ham_raise',
  'naturalglute hamraise': 'glute_ham_raise',
  'floorglute hamraise': 'glute_ham_raise',
  buttliftbridge: 'elevacao_pelvica',
  singlelegglutebridge: 'elevacao_pelvica_unilateral',
  physioballhipbridge: 'hip_bridge_bola',
  hipextensionwithbands: 'hip_extension_bands',
  hipliftWithband: 'hip_lift_band',
  hipflexionwithband: 'hip_flexion_band',
  oneleggedcablekickback: 'coice_polia',
  pullthrough: 'pull_through',
  reversehyperextension: 'reverse_hyperextension',

  // === ROW VARIATIONS ===
  bentoverdumbbellreardeltaisewithheadonbench: 'reverse_fly_apoiado',
  bentoverlowpulleysidelateral: 'elevacao_lateral_polia_baixa',
  'bentoveronearm longbarrow': 'remada_landmine',
  bentovertwoarmlongbarrow: 'remada_landmine',
  bentovertwodumbbellrow: 'remada_curvada_halteres',
  'bentovertwodumbbellrowwithpalm sin': 'remada_curvada_halteres_supinada',
  'cablerope reardeltrows': 'face_pull',
  elevatedcablerows: 'remada_polia_elevada',
  kneelinghighpulleyrow: 'remada_polia_alta',
  kneelingsinglearmhighpulleyrow: 'remada_unilateral_polia',
  leveragehighrow: 'leverage_high_row',
  leverageisorow: 'leverage_iso_row',
  lowpulleyrowtoneck: 'remada_baixa_pescoco',
  lyingcamberedbarbellrow: 'lying_cambered_row',
  lyingtbarrow: 'remada_cavalinho_deitado',
  onearmlongbarrow: 'remada_landmine_unilateral',
  reversegripbentoverrows: 'remada_curvada_supinada',
  seatedonearmcablepulleyrows: 'remada_unilateral_polia',
  shotgunrow: 'shotgun_row',
  sledrow: 'sled_row',
  smithmachinebentoverrow: 'remada_curvada_smith',
  straightbarbenchmidrows: 'mid_row',
  suspendedrow: 'suspended_row',
  uprightcablerow: 'remada_alta_polia',
  uprightrowwithbands: 'upright_row_resistance_band',

  // === PULL-UP/LAT PULLDOWN VARIATIONS ===
  bandassistedpullup: 'barra_assistida',
  chinup: 'chin_up',
  closeGripfrontlatpulldown: 'puxada_fechada',
  closegripfrontlatpulldown: 'puxada_fechada',
  'fullrangeof motionlatpulldown': 'puxada_amplitude_total',
  girondaSternumchins: 'gironda_sternum_chins',
  kippingmuscleup: 'muscle_up_kipping',
  mixedgripchin: 'mixed_grip_chin',
  muscleup: 'muscle_up',
  onearmchinup: 'chin_up_unilateral',
  onearmlatpulldown: 'puxada_unilateral',
  rockypullupsulldowus: 'rocky_pull_ups',
  scapularpullup: 'scapular_pull_up',
  sidetosidechins: 'side_to_side_chins',
  underhandcablepulldowns: 'puxada_supinada',
  vbarpulldown: 'puxada_triangulo',
  vbarpullup: 'pull_up_v_bar',
  weighfedpullups: 'barra_fixa_pesada',
  weightedpullups: 'barra_fixa_pesada',
  widegrippulldownbehindtheneck: 'puxada_atras_nuca',
  widegriprearpullup: 'pull_up_wide_grip',

  // === TRICEPS VARIATIONS ===
  bandskullcrusher: 'skull_crusher_bands',
  cableinclinetricepsextension: 'triceps_inclinado_polia',
  cablelyingtricepsextension: 'triceps_deitado_polia',
  cableonearmtricepextension: 'triceps_unilateral_polia',
  cableropeoverheadtricepsextension: 'triceps_corda_overhead',
  chainhandleextension: 'chain_handle_extension',
  declinecloseGripbenchtoskullcrusher: 'skull_crusher_declinado',
  declinedumbbellltricepsextension: 'triceps_declinado_halteres',
  declineezbartricesextension: 'triceps_declinado_ez',
  dipsttricepsversion: 'mergulho_triceps',
  dipstricepsversion: 'mergulho_triceps',
  'dumbbellonearmshoulderpres s': 'desenvolvimento_unilateral',
  dumbbellonearmtricepsextension: 'triceps_unilateral_halteres',
  dumbelltricepextensionpronatedgrip: 'triceps_pronado_halteres',
  inclinebarbelltricesextension: 'triceps_inclinado_barra',
  jmpress: 'jm_press',
  kneelingcabletricepsextension: 'triceps_ajoelhado_polia',
  lowcabletricepsextension: 'triceps_polia_baixa',
  'lyingclosegrip barbelltricesextensionbehindthehead': 'triceps_frances_fechado',
  'lyingclose gripbarbelltriecepprestochin': 'triceps_frances_queixo',
  machinetricesextension: 'triceps_maquina',
  machinetricepsextension: 'triceps_maquina',
  onearmpronateddumbbelltriecepesxtension: 'triceps_pronado_unilateral',
  onearmsupinateadumbbelltriecepsextension: 'triceps_supinado_unilateral',
  reversegriptricepspushdown: 'triceps_supinado_polia',
  reverseTricesbnchpress: 'supino_triceps_reverso',
  seatedbntoveronearmdumbbelltricesextension: 'triceps_sentado_curvado',
  seatedbentovertwoaremdumbbelltricesextension: 'triceps_sentado_curvado',
  seatedtricepspress: 'triceps_sentado',
  sledoverheadtricepsextension: 'triceps_sled_overhead',
  speedbandoverheadtriceps: 'triceps_overhead_bands',
  standindbetoveronedrumbbelltricepsextension: 'triceps_em_pe_curvado',
  standingbentovertwoarmdumbbelltriecepsextension: 'triceps_em_pe_curvado',
  standingdumbbelltricepsextension: 'triceps_em_pe_halteres',
  standinglowpulleyonearmtricepsextension: 'triceps_unilateral_polia_baixa',
  standingoverheadbarbelltricepsextension: 'triceps_overhead_barra',
  standingoneararmdumbbelltriecepsextension: 'triceps_unilateral_em_pe',
  standingtoweltricepsextension: 'triceps_towel',
  tatepress: 'tate_press',
  tricepsoverheadextensionwithrope: 'triceps_corda_overhead',
  tricepspushdownvbarattachment: 'triceps_v_bar',

  // === BICEPS VARIATIONS ===
  alternatehamercurl: 'rosca_martelo_alternada',
  alternatehammercurl: 'rosca_martelo_alternada',
  barbellcurlslyingagainstanincline: 'rosca_inclinada_barra',
  cablepreachercurl: 'rosca_scott_polia',
  crossbodyhammercurl: 'rosca_martelo_cruzada',
  dragcurl: 'drag_curl',
  dumbbellalternatebicepcurl: 'rosca_alternada',
  dumbbelproneinclinecurl: 'rosca_inclinada_prone',
  dumbbellseateddcurl: 'rosca_sentada',
  dumbbellseatedinnerbicepscurl: 'rosca_sentada_interna',
  inclinehammerurls: 'rosca_martelo_inclinada',
  inclinehammercurls: 'rosca_martelo_inclinada',
  inclineinnerbicepscurl: 'rosca_inclinada_interna',
  lyingcablelcurl: 'rosca_deitado_polia',
  lyingcablecurl: 'rosca_deitado_polia',
  lyingclosegipbarcurlonhighpulley: 'rosca_deitado_polia_alta',
  lyinghigbenchbarbellcurl: 'rosca_deitado_barra',
  lyingsupinedumbbellcurl: 'rosca_deitado_supinada',
  machinebicepcurl: 'rosca_maquina',
  machinepreachercurls: 'rosca_scott_maquina',
  onearmdumbbellpreachercurl: 'rosca_scott_unilateral',
  overheadcablecurl: 'rosca_overhead_polia',
  'reversebarbell curl': 'rosca_inversa',
  reversebarbellcurl: 'rosca_inversa',
  reversebarbellpreachercurls: 'rosca_scott_inversa',
  reversecablecurl: 'rosca_inversa_polia',
  reverseplatecurls: 'rosca_inversa_anilha',
  seatedbiceps: 'rosca_sentada',
  seatedclosegripconcentrationbarbellcurl: 'rosca_concentrada_barra',
  spidercurl: 'spider_curl',
  standingconcentrationcurl: 'rosca_concentrada_em_pe',
  standingdumbbellreversecurl: 'rosca_inversa_halteres',
  standinginnerbicepscurl: 'rosca_interna_em_pe',
  standingonearmcablecurl: 'rosca_unilateral_polia',
  standingonearmdumbbellcurloverinclinebench: 'rosca_unilateral_apoiada',
  standingpalminonerarmdumbbellpress: 'desenvolvimento_unilateral_palmas',
  'twoarmdumbbell preachercurl': 'rosca_scott_halteres',
  twoarmdumbbellpreachercurl: 'rosca_scott_halteres',
  widegripstandingbarbellcurl: 'rosca_pegada_larga',
  zottmancurl: 'zottman_curl',
  zottmanpreachercurl: 'zottman_preacher_curl',

  // === SHOULDER VARIATIONS ===
  'alternat ingcableshoulderpress': 'desenvolvimento_polia_alternado',
  alternatingcableshoulderpress: 'desenvolvimento_polia_alternado',
  alternatingdeltoidraise: 'elevacao_alternada',
  antigravitypress: 'anti_gravity_press',
  barbellinclineshoulderraise: 'elevacao_ombro_inclinada',
  barbellreardeltrow: 'remada_deltoides_posterior',
  'barbellshrugbehindthe back': 'encolhimento_atras',
  barbellshrugbehindtheback: 'encolhimento_atras',
  bentpress: 'bent_press',
  bradfordrockypresses: 'bradford_press',
  cablereardeltfly: 'crucifixo_inverso_polia',
  cableseatedlateralraise: 'elevacao_lateral_sentada_polia',
  cableshrugs: 'encolhimento_polia',
  dumbbellinclineshoulderraise: 'elevacao_ombro_inclinada_halteres',
  dumbbelllyingonearmrearlateralraise: 'elevacao_lateral_posterior_deitado',
  dumbbelllyingrearlateralraise: 'elevacao_lateral_posterior_deitado',
  dumbbellonearmuprifghtrow: 'remada_alta_unilateral',
  dumbbellonearmupriightrow: 'remada_alta_unilateral',
  'dumbbell raise': 'elevacao_halteres',
  dumbbellraise: 'elevacao_halteres',
  dumbbellscaption: 'scaption',
  dumbbellshrug: 'encolhimento_halteres',
  frontraiseandpullover: 'front_raise_pullover',
  frontinclinedumbbellraise: 'elevacao_frontal_inclinada',
  fronttwodumbbellraise: 'elevacao_frontal_dois_halteres',
  lateralraisewithbands: 'elevacao_lateral_bands',
  leverageshoulderpresss: 'desenvolvimento_leverage',
  leverageshoulderpress: 'desenvolvimento_leverage',
  leverageshrug: 'encolhimento_leverage',
  lyingonerarmlateralraise: 'elevacao_lateral_deitado',
  lyingonearmlateralraise: 'elevacao_lateral_deitado',
  lyingreardditraise: 'elevacao_posterior_deitado',
  lyingreardeltraise: 'elevacao_posterior_deitado',
  machineshouldermilitarypress: 'desenvolvimento_maquina',
  middlebackshrug: 'encolhimento_middle_back',
  onearmsidelaterals: 'elevacao_lateral_unilateral',
  'seatedbentoverrear deltraise': 'elevacao_posterior_sentado',
  seatedbentoverreardeltraise: 'elevacao_posterior_sentado',
  seatedcableshouldderpress: 'desenvolvimento_polia_sentado',
  seatedcableshoulderpress: 'desenvolvimento_polia_sentado',
  seateddumbbellpress: 'desenvolvimento_sentado',
  seatedfrontdeltoid: 'elevacao_frontal_sentada',
  seatedsidelateralraise: 'elevacao_lateral_sentada',
  shoulderpresswithbands: 'desenvolvimento_bands',
  sidelateralstofrontraise: 'elevacao_lateral_frontal',
  singledumbbellraise: 'elevacao_unilateral',
  smithmachinebehindthebackshrug: 'encolhimento_smith_atras',
  smithmachineonearmuprghtrow: 'remada_alta_smith_unilateral',
  smithmachineoverheadshoulderpress: 'desenvolvimento_smith',
  smithmachineuprichtrow: 'remada_alta_smith',
  smithmachineupriightrow: 'remada_alta_smith',
  smitinclineshoulderraise: 'elevacao_ombro_smith_inclinada',
  standingbradfordpress: 'bradford_press_em_pe',
  standingdumbbelluprightrow: 'remada_alta_halteres',
  standinglowpulleydeltoidraise: 'elevacao_deltoides_polia_baixa',
  standingmilitarypresss: 'desenvolvimento_militar',
  standingmilitarypress: 'desenvolvimento_militar',
  standingpalmsindumbbellpress: 'desenvolvimento_palmas_para_dentro',
  standingpressbehindeneck: 'desenvolvimento_atras_nuca',
  standingpressbehindneck: 'desenvolvimento_atras_nuca',

  // === LUNGE VARIATIONS ===
  bodyweightwalkinglunge: 'afundo_caminhada',
  crossoverreverselunge: 'afundo_cruzado',
  dumbbellrearlunge: 'afundo_reverso_halteres',
  elevatedbacklunge: 'afundo_elevado',
  lungepassthrouugh: 'afundo_pass_through',
  lungepassthrough: 'afundo_pass_through',
  lungesprint: 'lunge_sprint',
  smithsinglelegsplitsquat: 'agachamento_bulgaro_smith',
  splitlsquatwithdumbbells: 'split_squat_halteres',
  splitsquatwithdumbbells: 'split_squat_halteres',
  suspendedslitsquat: 'split_squat_suspenso',
  suspendedsplitsquat: 'split_squat_suspenso',

  // === CALF VARIATIONS ===
  calfmachineshoulderShrug: 'encolhimento_maquina_panturrilha',
  calfraiseonadumbbell: 'panturrilha_haltere',
  calfraiseiswithbands: 'panturrilha_bands',
  calfraisesswithbands: 'panturrilha_bands',
  rockingstandingcalfraise: 'panturrilha_rocking',
  smithmachinecalfraise: 'panturrilha_smith',
  smithmachinereversecalfraises: 'panturrilha_reversa_smith',
  standingdumbbellcalfraise: 'panturrilha_halteres',

  // === TRAPEZIUS EXERCISES ===
  bandpullapart: 'band_pull_apart',
  cableironcross: 'iron_cross_polia',
  cleanandpress: 'clean_and_press',
  cleanshrug: 'clean_shrug',
  hangclean: 'hang_clean',
  hangcleanbelowtheknees: 'hang_clean_baixo',
  powerclean: 'power_clean',
  powercleanfromblocks: 'power_clean_blocks',
  snatchshrug: 'snatch_shrug',

  // === PUSH-UP VARIATIONS ===
  clockpushup: 'flexao_relogio',
  closegrippushupoffofadumbbell: 'flexao_fechada_haltere',
  inclinepushup: 'flexao_inclinada',
  inclinepushupcloseGrip: 'flexao_inclinada_fechada',
  inclinepushupclosedrip: 'flexao_inclinada_fechada',
  inclinepushupdepthjump: 'flexao_inclinada_depth_jump',
  inclinepushupmedium: 'flexao_inclinada_media',
  inclinepushupreversegrip: 'flexao_inclinada_reversa',
  inclinepushupwide: 'flexao_inclinada_aberta',
  plyopushup: 'flexao_pliometrica',
  pushupsclosewndwidehandpositions: 'flexao_variacao',
  pushupsclosetricepsposition: 'flexao_triceps',
  pushuptosideplank: 'flexao_prancha_lateral',
  pushupwide: 'flexao_aberta',
  singleamrpushup: 'flexao_unilateral',
  singlearmpushup: 'flexao_unilateral',
  suspendedpushup: 'flexao_suspensa',

  // === OLYMPIC LIFTS ===
  clean: 'clean',
  cleanandjerk: 'clean_and_jerk',
  cleanfromblocks: 'clean_blocks',
  cleanpull: 'clean_pull',
  hangsnatch: 'hang_snatch',
  hangsnatchbelowknees: 'hang_snatch_baixo',
  heavingsnatchbalance: 'snatch_balance',
  jerkbalance: 'jerk_balance',
  jerkdipsquat: 'jerk_dip_squat',
  musclesnatch: 'muscle_snatch',
  powerjerk: 'power_jerk',
  powersnatch: 'power_snatch',
  powersnatchfromblocks: 'power_snatch_blocks',
  pushpress: 'push_press',
  pushpressbehindtheneck: 'push_press_atras_nuca',
  snatch: 'snatch',
  snatchbalance: 'snatch_balance',
  snatchfromblocks: 'snatch_blocks',
  snatchpull: 'snatch_pull',
  splitclean: 'split_clean',
  splitjerk: 'split_jerk',
  splitsnatch: 'split_snatch',
  squatjerk: 'squat_jerk',

  // === FUNCTIONAL/COMPOUND ===
  alternatingfloorpress: 'floor_press_alternado',
  alternatinghangclean: 'hang_clean_alternado',
  alternatingrenegaderow: 'renegade_row',
  battlingropes: 'battle_ropes',
  bearcrawlsleddrags: 'bear_crawl_sled',
  farmerswalk: 'farmers_walk',
  prowlersprint: 'prowler_push',
  rickshawcarry: 'rickshaw_carry',
  sledpush: 'sled_push',
  superman: 'superman',
  tireflip: 'tire_flip',
  yokewalk: 'yoke_walk',

  // === MACHINE EXERCISES ===
  adductor: 'adutora',
  dipmachine: 'mergulho_maquina',
  leveragedeclinechestpress: 'supino_declinado_leverage',
  lyingmachinesquat: 'agachamento_maquina_deitado',
  pallofpress: 'pallof_press',
  pallofpresswithrotation: 'pallof_press_rotacao',
  thighabductor: 'abducao_quadril',
  thighadductor: 'aducao_quadril',

  // === MISCELLANEOUS IMPORTANT ===
  airbike: 'air_bike',
  balllegcurl: 'flexora_bola',
  bentkneehipraise: 'elevacao_quadril_joelho_flexionado',
  bodyweightflyes: 'crucifixo_peso_corporal',
  bodyweightmidrow: 'remada_peso_corporal',
  cablehipadduction: 'aducao_quadril_polia',
  cubanpress: 'cuban_press',
  externalrotation: 'rotacao_externa',
  externalrotationwithband: 'rotacao_externa_band',
  externalrotationwithcable: 'rotacao_externa_polia',
  inchworm: 'inchworm',
  inclinebenchpull: 'remada_inclinada_banco',
  inclinedumbbellbenchwithpalmsfacingin: 'supino_inclinado_neutro',
  internalrotationwithband: 'rotacao_interna_band',
  landmine180s: 'landmine_180',
  landminelinearjammer: 'landmine_jammer',
  neckpress: 'neck_press',
  pronemanualhamsring: 'flexora_manual',
  pronemmanualhamsring: 'flexora_manual',
  seatedbandhamstringcurl: 'flexora_banda_sentado',
  singlearrmcablecrossover: 'crossover_unilateral',
  singlearmcablecrossover: 'crossover_unilateral',
  singlearmlinearjammer: 'landmine_jammer_unilateral',
  singleleghighboxsquat: 'box_squat_unilateral',
  singleleglegextension: 'extensora_unilateral',
  standinglegcurl: 'flexora_em_pe',
  straightarmdumbbellpullover: 'pullover_reto',
  'svend press': 'svend_press',
  svendpress: 'svend_press',
  weightedbenchdip: 'mergulho_banco_pesado',
  weightedsissysquat: 'sissy_squat_pesado',
};

/**
 * Build reverse map from exercise ID to folder name
 */
const EXERCISE_ID_TO_FOLDER_MAP: Record<string, string> = {};
for (const [folder, exerciseId] of Object.entries(FOLDER_TO_EXERCISE_ID_MAP)) {
  if (!EXERCISE_ID_TO_FOLDER_MAP[exerciseId]) {
    EXERCISE_ID_TO_FOLDER_MAP[exerciseId] = folder;
  }
}

/**
 * Get the exercise image from the exercises folder
 * @param exerciseId - The exercise ID (e.g., 'supino_reto')
 * @param angle - Which image to load (0 or 1)
 * @returns Image source or undefined if not found
 */
export function getExerciseImage(
  exerciseId: string,
  angle: 0 | 1 = 0,
): ImageSourcePropType | undefined {
  const resolvedExerciseId = resolveExerciseIdAlias(exerciseId);
  const normalizedId = normalizeString(resolvedExerciseId);

  // Try to find the folder name for this exercise
  const folderName = EXERCISE_ID_TO_FOLDER_MAP[resolvedExerciseId];

  if (folderName) {
    const images = EXERCISE_IMAGE_REQUIRES[folderName];
    if (images) {
      return angle === 0 ? images.img0 : images.img1;
    }
  }

  // Try fuzzy matching - look for folder that matches the normalized ID
  for (const [folder] of Object.entries(FOLDER_TO_EXERCISE_ID_MAP)) {
    if (
      normalizeString(folder).includes(normalizedId) ||
      normalizedId.includes(normalizeString(folder))
    ) {
      const images = EXERCISE_IMAGE_REQUIRES[folder];
      if (images) {
        // Cache this mapping for future use
        EXERCISE_ID_TO_FOLDER_MAP[resolvedExerciseId] = folder;
        return angle === 0 ? images.img0 : images.img1;
      }
    }
  }

  // Last resort: search all folders
  for (const [normalizedFolder, images] of Object.entries(EXERCISE_IMAGE_REQUIRES)) {
    if (normalizedFolder.includes(normalizedId) || normalizedId.includes(normalizedFolder)) {
      return angle === 0 ? images.img0 : images.img1;
    }
  }

  return undefined;
}

/**
 * Get all available images for an exercise (both angles)
 * @param exerciseId - The exercise ID
 * @returns Array of image sources
 */
export function getExerciseImages(exerciseId: string): ImageSourcePropType[] {
  const images: ImageSourcePropType[] = [];

  const img0 = getExerciseImage(exerciseId, 0);
  const img1 = getExerciseImage(exerciseId, 1);

  if (img0) images.push(img0);
  if (img1) images.push(img1);

  return images;
}

/**
 * Preload images for better performance
 * Call this during app initialization
 */
export function preloadExerciseImages(exerciseIds: string[]): void {
  // Images are already loaded statically, no need to preload
  // This function is kept for API compatibility
  console.log(`Preloaded ${exerciseIds.length} exercise images`);
}

/**
 * Get a random angle image for variety
 */
export function getRandomExerciseImage(exerciseId: string): ImageSourcePropType | undefined {
  const angle = Math.random() < 0.5 ? 0 : 1;
  return getExerciseImage(exerciseId, angle as 0 | 1);
}
