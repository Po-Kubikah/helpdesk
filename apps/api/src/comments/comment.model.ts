export interface Comment {
  readonly id: number;
  readonly ticketId: number;
  readonly authorId: number;
  text: string;
  readonly createdAt: string;
}
