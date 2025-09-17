export type AppErrorProps = {
  message: string;
  statusCode?: number; // HTTP status code, default 500
  code?: string; // Optional error code (e.g., 'USER_NOT_FOUND')
  isOperational?: boolean; // Distinguish expected vs programming errors
};

export class AppError extends Error {
  public statusCode: number;
  public code?: string;
  public isOperational: boolean;

  constructor({ message, statusCode = 500, code, isOperational = true }: AppErrorProps) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;

    Object.setPrototypeOf(this, new.target.prototype); // Fix prototype chain
    Error.captureStackTrace(this);
  }
}
