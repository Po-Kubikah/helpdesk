// Запит на зміну приймаємо лише з власних сторінок (захист від CSRF)
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  return (
    origin !== null &&
    URL.canParse(origin) &&
    new URL(origin).host === request.headers.get('host')
  );
}
