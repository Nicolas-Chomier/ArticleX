import type { NewUser, User } from '../../../shared/types';
import { getDb } from '../client';

/** Ligne brute telle que stockée en base (snake_case). */
interface UserRow {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

const toUser = (row: UserRow): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  createdAt: row.created_at,
});

/** Accès aux données de la table `users` (requêtes préparées, donc pas d'injection SQL). */
export const usersRepo = {
  findAll(): User[] {
    const rows = getDb().prepare('SELECT * FROM users ORDER BY id DESC').all() as UserRow[];
    return rows.map(toUser);
  },

  findByEmail(email: string): User | undefined {
    const row = getDb().prepare('SELECT * FROM users WHERE email = ?').get(email) as
      UserRow | undefined;
    return row && toUser(row);
  },

  insert(input: NewUser): User {
    const row = getDb()
      .prepare('INSERT INTO users (name, email) VALUES (@name, @email) RETURNING *')
      .get(input) as UserRow;
    return toUser(row);
  },

  delete(id: number): void {
    getDb().prepare('DELETE FROM users WHERE id = ?').run(id);
  },
};
