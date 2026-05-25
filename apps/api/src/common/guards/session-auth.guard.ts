import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { ConfigService } from '@nestjs/config';
  import { InjectRepository } from '@nestjs/typeorm';
  import { createHash } from 'crypto';
  import { Repository } from 'typeorm';
  
  import { Session } from '../../auth/session.entity';
  import { User } from '../../users/user.entity';
  import { AuthenticatedRequest } from '../types/authenticated-request';
  
  @Injectable()
  export class SessionAuthGuard implements CanActivate {
    constructor(
      private readonly configService: ConfigService,
  
      @InjectRepository(Session)
      private readonly sessionsRepository: Repository<Session>,
  
      @InjectRepository(User)
      private readonly usersRepository: Repository<User>,
    ) {}
  
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  
      const cookieName = this.configService.get<string>(
        'SESSION_COOKIE_NAME',
        'keykeep.sid',
      );
  
      const rawSessionToken = request.cookies?.[cookieName];
  
      if (!rawSessionToken) {
        throw new UnauthorizedException('Missing session');
      }
  
      const sessionTokenHash = this.hashSessionToken(rawSessionToken);
  
      const session = await this.sessionsRepository.findOne({
        where: { sessionTokenHash },
      });
  
      if (!session || session.revokedAt || session.expiresAt <= new Date()) {
        throw new UnauthorizedException('Invalid session');
      }
  
      const user = await this.usersRepository.findOne({
        where: { id: session.userId },
      });
  
      if (!user) {
        throw new UnauthorizedException('Invalid session user');
      }
  
      request.user = user;
      request.sessionId = session.id;
  
      return true;
    }
  
    private hashSessionToken(rawToken: string): string {
      return createHash('sha256').update(rawToken).digest('hex');
    }
  }