export interface Entity {
  readonly id: number;
}

// Promise, бо справжня база відповідає не одразу
export interface Repository<T extends Entity> {
  findAll(): Promise<T[]>;
  findById(id: number): Promise<T | undefined>;
  create(data: Omit<T, 'id'>): Promise<T>;
  update(id: number, changes: Partial<Omit<T, 'id'>>): Promise<T | undefined>;
  delete(id: number): Promise<boolean>;
}
