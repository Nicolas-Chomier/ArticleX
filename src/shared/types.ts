/** Types métier partagés entre main, preload et renderer. */

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

export interface NewUser {
  name: string;
  email: string;
}
