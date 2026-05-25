import { IsEmail, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @MaxLength(320)
  email: string;

  /**
   * This is not the master password.
   * Later the frontend will derive this from the master password.
   */
  @IsString()
  authVerifier: string;
}