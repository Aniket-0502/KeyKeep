import {
    Body,
    Controller,
    Get,
    Post,
    Req,
    Res,
    UseGuards,
  } from '@nestjs/common';
  import { ConfigService } from '@nestjs/config';
  import type { Request, Response } from 'express';
  
  import { CurrentUser } from '../common/decorators/current-user.decorator';
  import { SessionAuthGuard } from '../common/guards/session-auth.guard';
  import { User } from '../users/user.entity';
  import { AuthService } from './auth.service';
  import { LoginDto } from './dto/login.dto';
  import { RegisterDto } from './dto/register.dto';
  
  @Controller('auth')
  export class AuthController {
    constructor(
      private readonly authService: AuthService,
      private readonly configService: ConfigService,
    ) {}
  
    @Post('register')
    async register(
      @Body() dto: RegisterDto,
      @Req() request: Request,
      @Res({ passthrough: true }) response: Response,
    ) {
      const result = await this.authService.register(dto, {
        userAgent: request.headers['user-agent'],
        ip: request.ip,
      });
  
      this.setSessionCookie(response, result.sessionToken, result.expiresAt);
  
      return {
        user: result.user,
      };
    }
  
    @Post('login')
    async login(
      @Body() dto: LoginDto,
      @Req() request: Request,
      @Res({ passthrough: true }) response: Response,
    ) {
      const result = await this.authService.login(dto, {
        userAgent: request.headers['user-agent'],
        ip: request.ip,
      });
  
      this.setSessionCookie(response, result.sessionToken, result.expiresAt);
  
      return {
        user: result.user,
      };
    }
  
    @Post('logout')
    async logout(
      @Req() request: Request,
      @Res({ passthrough: true }) response: Response,
    ) {
      const cookieName = this.getCookieName();
      const rawSessionToken = request.cookies?.[cookieName];
  
      await this.authService.logout(rawSessionToken);
  
      response.clearCookie(cookieName, {
        httpOnly: true,
        secure: this.isCookieSecure(),
        sameSite: 'lax',
        path: '/',
      });
  
      return {
        success: true,
      };
    }
  
    @UseGuards(SessionAuthGuard)
    @Get('me')
    me(@CurrentUser() user: User) {
      return {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
        },
      };
    }
  
    private setSessionCookie(
      response: Response,
      sessionToken: string,
      expiresAt: Date,
    ): void {
      response.cookie(this.getCookieName(), sessionToken, {
        httpOnly: true,
        secure: this.isCookieSecure(),
        sameSite: 'lax',
        expires: expiresAt,
        path: '/',
      });
    }
  
    private getCookieName(): string {
      return this.configService.get<string>('SESSION_COOKIE_NAME', 'keykeep.sid');
    }
  
    private isCookieSecure(): boolean {
      return this.configService.get<string>('COOKIE_SECURE') === 'true';
    }
  }