import { JWTPayload } from '@tijarti/shared';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}
