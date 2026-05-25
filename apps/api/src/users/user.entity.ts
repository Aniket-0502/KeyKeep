import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
  } from 'typeorm';
  
  import { Session } from '../auth/session.entity';
  
  @Entity('users')
  export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Index({ unique: true })
    @Column({ type: 'varchar', length: 320 })
    email: string;
  
    @Column({ name: 'display_name', type: 'varchar', length: 120, nullable: true })
    displayName: string | null;
  
   
    @Column({ name: 'auth_secret_hash', type: 'text' })
    authSecretHash: string;
  
   
    @Column({ name: 'kdf_salt', type: 'text' })
    kdfSalt: string;
  
    @Column({ name: 'kdf_algorithm', type: 'varchar', length: 50, default: 'argon2id' })
    kdfAlgorithm: string;
  
    @Column({ name: 'kdf_memory_cost', type: 'integer' })
    kdfMemoryCost: number;
  
    @Column({ name: 'kdf_time_cost', type: 'integer' })
    kdfTimeCost: number;
  
    @Column({ name: 'kdf_parallelism', type: 'integer' })
    kdfParallelism: number;
  
    @OneToMany(() => Session, (session) => session.user)
    sessions: Session[];
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }