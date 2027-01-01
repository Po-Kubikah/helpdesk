export class FieldErrorDto {
  field!: string;
  message!: string;
}

/** Помилка за RFC 9457 */
export class ProblemDto {
  /** @example about:blank */
  type!: string;
  title!: string;
  status!: number;
  detail?: string;
  instance?: string;
  requestId?: string;
  /** Помилки окремих полів, лише для 422 */
  errors?: FieldErrorDto[];
}
