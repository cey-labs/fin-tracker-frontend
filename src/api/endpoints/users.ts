import client from '../client';
import { UserResponse, UserUpdateRequest } from '../../types/user';

export const usersApi = {
  getMe: () => client.get<UserResponse>('/api/v1/users/me').then((r) => r.data),

  update: (body: UserUpdateRequest) =>
    client.put<UserResponse>('/api/v1/users/me', body).then((r) => r.data),

  delete: () => client.delete('/api/v1/users/me'),
};
