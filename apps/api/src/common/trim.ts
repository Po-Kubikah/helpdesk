import { Transform } from 'class-transformer';

const trim = (value: unknown): unknown =>
  typeof value === 'string' ? value.trim() : value;

// Прибирає пробіли на краях рядка або кожного рядка в масиві
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    Array.isArray(value) ? value.map(trim) : trim(value),
  );
