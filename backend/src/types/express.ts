import { UserRole } from './index';

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        email: string;
        role: UserRole;
      };
    }
  }
}

// This file must be imported somewhere to ensure the type augmentation is applied
export {};
