import { ZodError, ZodSchema } from 'zod';

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; issues: { path: string; message: string }[] };

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function issuePath(path: (string | number)[]) {
  if (!path.length) return '';
  return path.map(String).join('.');
}

function zodPathToString(path: readonly (string | number | symbol)[]) {
  if (!path.length) return '';
  return path
    .map((p) => {
      if (typeof p === 'symbol') return p.description ?? 'symbol';
      return String(p);
    })
    .join('.');
}

export function validate<T>(schema: ZodSchema<T>, input: unknown): ValidationResult<T> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return { ok: true, data: parsed.data };

  const err: ZodError = parsed.error;
  return {
    ok: false,
    issues: err.issues.map((i) => ({ path: zodPathToString(i.path), message: i.message })),
  };
}
