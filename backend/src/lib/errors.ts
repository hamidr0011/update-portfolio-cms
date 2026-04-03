export class ApiError extends Error {
  statusCode: number;
  code: string;
  field?: string;
  details?: unknown;

  constructor(statusCode: number, code: string, message: string, field?: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.field = field;
    this.details = details;
  }
}
