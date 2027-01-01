import { applyDecorators } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ProblemDto } from './problem.dto.js';

const descriptions = {
  400: 'Запит не вдалося розібрати',
  401: 'Немає токена або він недійсний',
  403: 'Користувачеві бракує прав',
  404: 'Заявки немає',
  409: 'Такий перехід стану заборонено',
  422: 'Дані не відповідають правилам',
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
