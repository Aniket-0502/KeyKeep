import {
    Injectable,
    UnauthorizedException,
  } from '@nestjs/common';
  import { ConfigService } from '@nestjs/config';
  import { InjectRepository } from '@nestjs/typeorm';
  import { createHash, createHmac, timingSafeEqual } from 'crypto';
  import { nanoid } from 'nanoid';
  import { Repository } from 'typeorm';
  
  import { UsersService } from '../users/users.service';
  import { User } from '../users/user.entity';
  import { LoginDto } from './dto/login.dto';
  import { RegisterDto } from './dto/register.dto';
  import { Session } from './session.entity';
  
  type AuthResult = {
    user: {
      id: string;
      email: string;
      displayName: string | null;
    };
    sessionToken: string;
    expiresAt: Date;
  };
  
  @Injectable()
  export class AuthService {
    constructor(
      private readonly configService: ConfigService,
      private readonly usersService: UsersService,
  
      @InjectRepository(Session)
      private readonly sessionsRepository: Repository<Session>,
    ) {}
  
    async register(dto: RegisterDto, meta: { userAgent?: string; ip?: string }): Promise<AuthResult> {
      const authSecretHash = this.hashAuthVerifier(dto.authVerifier);
  
      const user = await this.usersService.create({
        ...dto,
        authSecretHash,
      });
  
      const session = await this.createSession(user.id, meta);
  
      return {
        user: this.toSafeUser(user),
        sessionToken: session.rawToken,
        expiresAt: session.expiresAt,
      };
    }
  
    async login(dto: LoginDto, meta: { userAgent?: string; ip?: string }): Promise<AuthResult> {
      const user = await this.usersService.findByEmail(dto.email);
  
      if (!user) {
        throw new UnauthorizedException('Invalid email or auth verifier');
      }
  
      const incomingHash = this.hashAuthVerifier(dto.authVerifier);
  
      if (!this.safeCompare(incomingHash, user.authSecretHash)) {
        throw new UnauthorizedException('Invalid email or auth verifier');
      }
  
      const session = await this.createSession(user.id, meta);
  
      return {
        user: this.toSafeUser(user),
        sessionToken: session.rawToken,
        expiresAt: session.expiresAt,
      };
    }
  
    async logout(rawSessionToken: string | undefined): Promise<void> {
      if (!rawSessionToken) {
        return;
      }
  
      const sessionTokenHash = this.hashSessionToken(rawSessionToken);
  
      await this.sessionsRepository.update(
        { sessionTokenHash },
        { revokedAt: new Date() },
      );
    }
  
    private async createSession(
      userId: string,
      meta: { userAgent?: string; ip?: string },
    ): Promise<{ rawToken: string; expiresAt: Date }> {
      const rawToken = nanoid(64);
      const sessionTokenHash = this.hashSessionToken(rawToken);
  
      const ttlDays = Number(this.configService.get<string>('SESSION_TTL_DAYS') ?? 7);
  
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + ttlDays);
  
      const session = this.sessionsRepository.create({
        userId,
        sessionTokenHash,
        userAgent: meta.userAgent ?? null,
        ipAddress: meta.ip ?? null,
        expiresAt,
        revokedAt: null,
      });
  
      await this.sessionsRepository.save(session);
  
      return {
        rawToken,
        expiresAt,
      };
    }
  
    private hashAuthVerifier(authVerifier: string): string {
      const pepper = this.configService.getOrThrow<string>('AUTH_VERIFIER_PEPPER');
  
      return createHmac('sha256', pepper)
        .update(authVerifier)
        .digest('hex');
    }
  
    private hashSessionToken(rawToken: string): string {
      return createHash('sha256').update(rawToken).digest('hex');
    }
  
    private safeCompare(a: string, b: string): boolean {
      const aBuffer = Buffer.from(a);
      const bBuffer = Buffer.from(b);
  
      if (aBuffer.length !== bBuffer.length) {
        return false;
      }
  
      return timingSafeEqual(aBuffer, bBuffer);
    }
  
    private toSafeUser(user: User): AuthResult['user'] {
      return {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      };
    }
  }