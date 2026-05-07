import { Model, Relation } from '@nozbe/watermelondb'; // <--- Importe Relation
import { children, date, field, readonly, relation } from '@nozbe/watermelondb/decorators';
import Routine from './Routine';

export default class WorkoutSession extends Model {
  static table = 'workout_sessions';

  @relation('routines', 'routine_id') routine!: Relation<Routine>;

  @field('user_id') userId?: string;
  @date('start_time') startTime!: Date;
  @date('end_time') endTime?: Date;
  @field('status') status!: string; // 'ongoing', 'completed'

  @children('performed_sets') performedSets!: any;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
