import type { NewUser, User } from '../../shared/types';
import { usersRepo } from '../db/repositories/users.repo';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const EMAIL_MAX = 254; // longueur maximale d'une adresse email (RFC 5321)

/**
 * Logique métier : validation des entrées venant du renderer
 * (ne jamais faire confiance aux données IPC), puis accès aux données.
 */
export const usersService = {
  list(): User[] {
    return usersRepo.findAll();
  },

  create(input: NewUser): User {
    const name = String(input?.name ?? '').trim();
    const email = String(input?.email ?? '')
      .trim()
      .toLowerCase();

    if (!name) throw new Error('Le nom est obligatoire.');
    if (name.length > NAME_MAX) throw new Error(`Le nom est limité à ${NAME_MAX} caractères.`);
    if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) throw new Error('Email invalide.');
    if (usersRepo.findByEmail(email)) throw new Error('Cet email existe déjà.');

    return usersRepo.insert({ name, email });
  },

  remove(id: number): void {
    if (!Number.isInteger(id)) throw new Error('Identifiant invalide.');
    usersRepo.delete(id);
  },
};
