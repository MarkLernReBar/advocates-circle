import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

interface User {
  userId: string;
  email: string;
  name: string;
  roles: string[];
}

// This interface will match Azure B2C claims later
interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  roles: string[];
  userId: string;
  iat?: number;
  exp?: number;
}

export const generateToken = (user: User): string => {
  const payload: AuthTokenPayload = {
    sub: user.userId,
    email: user.email,
    name: user.name,
    roles: user.roles,
    userId: user.userId
  };

  return jwt.sign(payload, process.env.JWT_SECRET || 'development_secret', {
    expiresIn: '24h'
  });
};

export const validateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    // In production, this will be replaced with Azure B2C validation
    if (!isProduction) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'development_secret') as AuthTokenPayload;
      req.user = {
        homeAccountId: decoded.sub,
        environment: 'development',
        tenantId: '',
        username: decoded.email,
        localAccountId: decoded.sub,
        name: decoded.name,
        // Add these properties to match our extended AccountInfo type
        userId: decoded.sub,
        roles: decoded.roles
      };
    }

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ message: 'Authentication failed' });
  }
};

export const requireRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !req.user.roles || !req.user.roles.includes(role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
}; 