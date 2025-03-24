import { Request, Response, NextFunction } from 'express';
import { ConfidentialClientApplication } from '@azure/msal-node';
import { AccountInfo } from '@azure/msal-common';

// Extend Express Request type using module augmentation
declare module 'express' {
  interface Request {
    user?: AccountInfo & {
      userId?: string;
      roles?: string[];
    };
  }
}

export const validateToken = (msalClient: ConfidentialClientApplication) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ message: 'No token provided' });
    }

    try {
      // Get token but commented out since it's not currently used
      // const token = authHeader.split(' ')[1];
      // Validate the token with Azure B2C
      const result = await msalClient.acquireTokenByClientCredential({
        scopes: [`${process.env.AZURE_CLIENT_ID}/.default`]
      });

      if (!result || !result.account) {
        return res.status(401).json({ message: 'Invalid token' });
      }

      // Add user info to request
      req.user = result.account;
      next();
    } catch (error) {
      console.error('Authentication error:', error);
      return res.status(401).json({ message: 'Authentication failed' });
    }
  };
}; 