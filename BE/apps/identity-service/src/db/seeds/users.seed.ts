
import { UserRole } from '@app/common';
import { User } from '../../domain';

export const usersSeed: Partial<User>[] = [
  {
    email: 'admin@artium.com',
    password: 'password123',
    fullName: 'Artium Admin',
    roles: [UserRole.ADMIN],
    isEmailVerified: true,
    isActive: true,
  },
  {
    email: 'seller1@artium.com',
    password: 'password123',
    fullName: 'Seller One',
    roles: [UserRole.SELLER],
    isEmailVerified: true,
    isActive: true,
  },
  {
    email: 'collector1@artium.com',
    password: 'password123',
    fullName: 'Collector One',
    roles: [UserRole.COLLECTOR],
    isEmailVerified: true,
    isActive: true,
  },
];
