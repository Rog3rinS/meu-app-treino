import { Model } from '@nozbe/watermelondb';
import { children, date, field, readonly } from '@nozbe/watermelondb/decorators';

export default class Routine extends Model {
  static table = 'routines';

  static associations = {
    routine_exercises: { type: 'has_many', foreignKey: 'routine_id' },
    workout_sessions: { type: 'has_many', foreignKey: 'routine_id' },
  } as const;

  @field('name') name!: string;
  @field('user_id') userId?: string;
  @field('goal') goal?: string;
  @field('is_active') isActive!: boolean;

  @date('last_used') lastUsed?: Date;

  // Datas (Watermelon converte timestamp <-> Date automaticamente)
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relacionamento: Uma rotina tem muitos Exercícios
  // Isso substitui o `List<Exercicio> exercicios` do Flutter
  @children('routine_exercises') exercises!: any;
}
