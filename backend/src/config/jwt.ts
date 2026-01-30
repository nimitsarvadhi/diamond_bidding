import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';
import config from './index';
import { UserRole } from '../types';

// JWT payload interface
export interface TokenPayload extends JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
}

// Generate access token
export const generateToken = (payload: Omit<TokenPayload, 'iat' | 'exp'>): string => {
  const options: SignOptions = {
    expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, config.jwt.secret, options);
};

// Verify token
export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
};

// Decode token without verification (for expired token info)
export const decodeToken = (token: string): TokenPayload | null => {
  const decoded = jwt.decode(token);
  return decoded as TokenPayload | null;
};
