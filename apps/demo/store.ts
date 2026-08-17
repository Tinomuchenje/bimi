export interface User {
  id: string;
  email: string;
}

export const store = new Map<string, User>();
