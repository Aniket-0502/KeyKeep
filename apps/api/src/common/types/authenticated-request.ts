import { Request } from 'express';

import { User } from '../../users/user.entity';

export type AuthenticatedRequest = Request & {
  user: User;
  sessionId: string;
};