import { IPC } from '../../shared/ipc';
import type { NewUser } from '../../shared/types';
import { usersService } from '../services/users.service';
import { secureHandle } from './secure';

export function registerUsersIpc(): void {
  secureHandle(IPC.users.list, () => usersService.list());
  secureHandle(IPC.users.create, (_event, input: NewUser) => usersService.create(input));
  secureHandle(IPC.users.remove, (_event, id: number) => usersService.remove(id));
}
