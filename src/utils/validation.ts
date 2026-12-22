export type ValidationResult = {
  valid: boolean;
  errors: Record<string, string>;
};

export function normalizeHandle(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return trimmed;
  }
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
}

export function validateSignal(values: {
  body: string;
  tags: string[];
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (values.body.trim().length < 8) {
    errors.body = 'Signal must be at least 8 characters.';
  }

  if (values.body.length > 280) {
    errors.body = 'Signal must stay under 280 characters.';
  }

  if (values.tags.length === 0) {
    errors.tags = 'Select at least one frequency tag.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
