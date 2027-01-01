// Декоратор методу: звичайна функція, яка підміняє метод своєю обгорткою.
// Аргументи не друкуємо: у них можуть бути особисті дані
export function logCall<A extends unknown[], R>(
  _target: object,
  name: string,
  descriptor: TypedPropertyDescriptor<(...args: A) => R>,
): void {
  const original = descriptor.value;
  if (!original) return;

  descriptor.value = function (this: object, ...args: A): R {
    console.log(`[виклик] ${this.constructor.name}.${name}`);
    return original.apply(this, args);
  };
}
