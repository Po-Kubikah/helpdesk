import { logCall } from './log-call.js';
import type { Entity, Repository } from './repository.js';

export class InMemoryRepository<T extends Entity> implements Repository<T> {
  private readonly items = new Map<number, T>();
  private nextId = 1;

  findAll(): Promise<T[]> {
    return Promise.resolve([...this.items.values()]);
  }

  findById(id: number): Promise<T | undefined> {
    return Promise.resolve(this.items.get(id));
  }

  @logCall
  create(data: Omit<T, 'id'>): Promise<T> {
    const item = { ...data, id: this.nextId++ } as T;
    this.items.set(item.id, item);
    return Promise.resolve(item);
  }

  @logCall
  update(id: number, changes: Partial<Omit<T, 'id'>>): Promise<T | undefined> {
    const current = this.items.get(id);
    if (!current) return Promise.resolve(undefined);
    const updated = { ...current, ...changes, id };
    this.items.set(id, updated);
    return Promise.resolve(updated);
  }

  @logCall
  delete(id: number): Promise<boolean> {
    return Promise.resolve(this.items.delete(id));
  }
}
