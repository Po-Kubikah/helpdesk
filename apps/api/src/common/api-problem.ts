import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ProblemDto } from './problem.dto.js';

const descriptions = {
  400: 'Запит не вдалося розібрати',
  401: 'Вхід не підтверджено',
  403: 'Користувачеві бракує прав',
  404: 'Не знайдено',
  409: 'Суперечить поточному стану даних',
  422: 'Дані не відповідають правилам',
  429: 'Забагато спроб, зачекайте',
} as const;

// Один рядок над методом замість окремого опису для кожної помилки
export function ApiProblemResponses(...codes: (keyof typeof descriptions)[]) {
  return applyDecorators(
    ApiExtraModels(ProblemDto),
    ...codes.map((status) =>
      ApiResponse({
        status,
        description: descriptions[status],
        content: {
          'application/problem+json': {
            schema: { $ref: getSchemaPath(ProblemDto) },
          },
        },
      }),
    ),
  );
}
