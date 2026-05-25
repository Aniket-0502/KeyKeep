import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RegisterDto } from '../auth/dto/register.dto';
import { User } from './user.entity';

type CreateUserInput = RegisterDto & {
  authSecretHash: string;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: { email: input.email.toLowerCase() },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const user = this.usersRepository.create({
      email: input.email.toLowerCase(),
      displayName: input.displayName ?? null,
      authSecretHash: input.authSecretHash,
      kdfSalt: input.kdfSalt,
      kdfAlgorithm: input.kdfAlgorithm,
      kdfMemoryCost: input.kdfMemoryCost,
      kdfTimeCost: input.kdfTimeCost,
      kdfParallelism: input.kdfParallelism,
    });

    return this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
    });
  }
}