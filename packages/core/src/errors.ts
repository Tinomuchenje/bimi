export class RouteError extends Error {
  constructor(
    public readonly code: string,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'RouteError';
  }
}

export type InferErrors<C extends { errors: readonly string[] }> = C['errors'][number];
