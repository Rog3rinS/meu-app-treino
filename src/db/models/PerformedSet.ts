import { Model, Relation } from '@nozbe/watermelondb'; // <--- Importe Relation
import { date, field, readonly, relation } from '@nozbe/watermelondb/decorators';
import WorkoutSession from './WorkoutSession';

export default class PerformedSet extends Model {
  static table = 'performed_sets';

  // Boas práticas do Watermelon: Definir associações melhora a performance das queries
  static associations = {
    workout_sessions: { type: 'belongs_to', key: 'session_id' },
  } as const;

  // RELACIONAMENTO (Pai)
  // Substitui o fato de estar "dentro" do Map no Flutter
  @relation('workout_sessions', 'session_id') session!: Relation<WorkoutSession>;

  @field('user_id') userId?: string;

  // DADOS DA SÉRIE
  // Equivalente à chave do Map no Flutter (ex: ID do exercício)
  @field('exercise_name') exerciseName!: string;

  // Equivalente ao 'repeticoes' (int) do serie_model.dart
  @field('reps_count') repsCount!: number;

  // Equivalente ao 'carga' (double) do serie_model.dart
  @field('weight_kg') weightKg!: number;

  // Novo campo útil: status (feito ou pulado)
  @field('is_done') isDone!: boolean;

  @field('label') label?: string; // 'aquecimento', 'drop_set', etc.
  @field('set_index') setIndex?: number;

  // TIMESTAMPS (Obrigatórios para Sync)
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
