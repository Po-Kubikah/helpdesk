export type Role = 'student' | 'teacher' | 'admin';

export interface User {
  readonly id: number;
  name: string;
  email: string;
  role: Role;
}
