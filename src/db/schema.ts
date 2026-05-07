import { appSchema, tableSchema } from '@nozbe/watermelondb';

export default appSchema({
  version: 4,
  tables: [
    // Tabela: Rotinas (ex: Treino A, Treino B)
    // Equivalente ao seu RotinaModel do Flutter
    tableSchema({
      name: 'routines',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
        { name: 'name', type: 'string' },
        { name: 'goal', type: 'string', isOptional: true },
        { name: 'is_active', type: 'boolean' },
        { name: 'last_used', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' }, // Obrigatório para sync
      ],
    }),

    // Tabela: Exercícios da Rotina (O planejamento)
    // Equivalente ao ExercicioDaRotinaModel
    tableSchema({
      name: 'routine_exercises',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
        { name: 'routine_id', type: 'string', isIndexed: true },
        { name: 'exercise_name', type: 'string' },
        { name: 'order_index', type: 'number' },
        { name: 'sets_config', type: 'string', isOptional: true },
        { name: 'observations', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabela: Sessões de Treino (O histórico do que foi feito)
    // Equivalente ao SessaoDeTreinoModel
    tableSchema({
      name: 'workout_sessions',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
        { name: 'routine_id', type: 'string', isIndexed: true },
        { name: 'start_time', type: 'number' },
        { name: 'end_time', type: 'number', isOptional: true },
        { name: 'status', type: 'string' }, // 'ongoing', 'completed'
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    tableSchema({
      name: 'body_measurements',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
        { name: 'date', type: 'number' },
        { name: 'weight', type: 'number', isOptional: true },
        { name: 'chest', type: 'number', isOptional: true }, // Peito
        { name: 'waist', type: 'number', isOptional: true }, // Cintura
        { name: 'abdomen', type: 'number', isOptional: true },
        { name: 'hips', type: 'number', isOptional: true }, // Quadril
        { name: 'arm_right', type: 'number', isOptional: true },
        { name: 'arm_left', type: 'number', isOptional: true },
        { name: 'thigh_right', type: 'number', isOptional: true }, // Coxa
        { name: 'thigh_left', type: 'number', isOptional: true },
        { name: 'calf_right', type: 'number', isOptional: true }, // Panturrilha
        { name: 'calf_left', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
    // Tabela: Sets Realizados (Cada série feita com peso real)
    tableSchema({
      name: 'performed_sets',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true, isOptional: true },
        { name: 'session_id', type: 'string', isIndexed: true },
        { name: 'exercise_name', type: 'string' },
        { name: 'set_index', type: 'number', isOptional: true },
        { name: 'reps_count', type: 'number' },
        { name: 'weight_kg', type: 'number' },
        { name: 'label', type: 'string', isOptional: true },
        { name: 'is_done', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    tableSchema({
      name: 'profiles',
      columns: [
        { name: 'user_id', type: 'string', isIndexed: true },
        { name: 'display_name', type: 'string', isOptional: true },
        { name: 'email', type: 'string', isOptional: true },
        { name: 'photo_uri', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
