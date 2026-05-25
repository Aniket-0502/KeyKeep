import {
    IsEmail,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
  } from 'class-validator';
  
  export class RegisterDto {
    @IsEmail()
    @MaxLength(320)
    email: string;
  
    @IsOptional()
    @IsString()
    @MaxLength(120)
    displayName?: string;
  
    /**
     * Temporary test input for Phase 2B.
     * Later, frontend crypto will derive this from the master password flow.
     * Do NOT send the raw master password here.
     */
    @IsString()
    authVerifier: string;
  
    @IsString()
    kdfSalt: string;
  
    @IsString()
    kdfAlgorithm: string;
  
    @IsInt()
    @Min(1)
    kdfMemoryCost: number;
  
    @IsInt()
    @Min(1)
    kdfTimeCost: number;
  
    @IsInt()
    @Min(1)
    kdfParallelism: number;
  }