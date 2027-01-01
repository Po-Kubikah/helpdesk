import {
  type ArgumentMetadata,
  BadRequestException,
  Injectable,
  type PipeTransform,
} from '@nestjs/common';

const maxId = 2_147_483_647; // найбільше число типу integer у PostgreSQL

// ParseIntPipe пропускає 0 і -1, а номер завжди додатний
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string, { data }: ArgumentMetadata): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || id < 1 || id > maxId) {
      throw new BadRequestException(`${data} має бути цілим додатним числом`);
    }
    return id;
  }
}
