import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config';

export interface TokenPayload {
  userId: number;
  openid: string;
}

export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: jwtConfig.expiresIn as jwt.SignOptions['expiresIn'],
  });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, jwtConfig.secret) as TokenPayload;
};
