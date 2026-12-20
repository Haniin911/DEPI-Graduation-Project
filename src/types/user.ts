export interface User {
  _id: string;
  id?: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  address?: string;
  contact?: string;
  userId?: number;
  createdAt?: string;
}