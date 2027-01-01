import { environmentManager, QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // пів хвилини дані вважаємо свіжими
        // Відповідь 4xx від повтору не зміниться, а збій мережі може минути
        retry: (failures, error) =>
          failures < 2 &&
          !(
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500
          ),
      },
    },
  });
}

let browserClient: QueryClient | undefined;

// На сервері кеш свій для кожного запиту: спільний показав би чужі дані.
// У браузері кеш один, доки відкрито сайт
export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) return makeQueryClient();
  return (browserClient ??= makeQueryClient());
}
