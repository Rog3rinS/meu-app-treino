import { z } from 'zod';

// Parses common user numeric formats ("80,5" -> 80.5) and treats empty as undefined.
export const optionalUserNumber = z
  .string()
  .trim()
  .transform((v) => (v.length ? v.replace(',', '.') : ''))
  .transform((v) => (v.length ? Number(v) : undefined))
  .refine((n) => n === undefined || Number.isFinite(n), { message: 'invalid_number' });

export const createMeasurementInputSchema = z
  .object({
    weight: optionalUserNumber,
    chest: optionalUserNumber,
    waist: optionalUserNumber,
    abdomen: optionalUserNumber,
    hips: optionalUserNumber,
    arm_right: optionalUserNumber,
    arm_left: optionalUserNumber,
    thigh_right: optionalUserNumber,
    thigh_left: optionalUserNumber,
    calf_right: optionalUserNumber,
    calf_left: optionalUserNumber,
  })
  .superRefine((data, ctx) => {
    const hasAny = Object.values(data).some((v) => typeof v === 'number' && v > 0);
    if (!hasAny) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'at_least_one_measurement',
        path: ['weight'],
      });
    }

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'number' && value < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'must_be_non_negative',
          path: [key],
        });
      }
    }
  });

export const createRoutineInputSchema = z.object({
  name: z.string().trim().min(1),
  exercises: z
    .array(
      z.object({
        exerciseId: z.string().trim().min(1),
        series: z.array(z.object({ label: z.string().min(1) })).min(1),
        observations: z.string().optional().default(''),
      }),
    )
    .default([]),
});

export const performedSetToSaveSchema = z.object({
  exerciseName: z.string().trim().min(1),
  setIndex: z.number().int().nonnegative(),
  repsCount: z.number().int().nonnegative(),
  weightKg: z.number().nonnegative(),
  label: z.string().optional(),
});
