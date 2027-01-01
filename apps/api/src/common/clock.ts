// Час приходить ззовні, тому тест може підставити будь-яку дату
export interface Clock {
  now(): Date;
}

// Інтерфейс зникає після компіляції, тож контейнеру потрібен окремий токен
export const CLOCK = Symbol('CLOCK');

export const systemClock: Clock = { now: () => new Date() };
