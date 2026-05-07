import { Model, Relation } from '@nozbe/watermelondb'; // <--- Adicione Relation
import { date, field, readonly, relation } from '@nozbe/watermelondb/decorators';
import Routine from './Routine';

export default class RoutineExercise extends Model {
  static table = 'routine_exercises';

  // Relacionamento: Pertence a uma Rotina
  @relation('routines', 'routine_id') routine!: Relation<Routine>;

  @field('user_id') userId?: string;
  @field('exercise_name') exerciseName!: string;
  @field('order_index') orderIndex!: number;
  @field('sets_config') setsConfig?: string;
  @field('observations') observations?: string;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
