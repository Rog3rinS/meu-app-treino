import { Model } from '@nozbe/watermelondb';
import { date, field, readonly } from '@nozbe/watermelondb/decorators';

export default class BodyMeasurement extends Model {
  static table = 'body_measurements';
  @field('user_id') userId?: string;
  @date('date') measuredAt!: Date;
  @field('weight') weight!: number;
  @field('chest') chest!: number;
  @field('waist') waist!: number;
  @field('abdomen') abdomen!: number;
  @field('hips') hips!: number;
  @field('arm_right') armRight!: number;
  @field('arm_left') armLeft!: number;
  @field('thigh_right') thighRight!: number;
  @field('thigh_left') thighLeft!: number;
  @field('calf_right') calfRight!: number;
  @field('calf_left') calfLeft!: number;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // compatibility getter
  get date() {
    return this.measuredAt;
  }
}
