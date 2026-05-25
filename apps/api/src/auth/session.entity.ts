import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
  } from 'typeorm';
  
  import { User } from '../users/user.entity';
  
  @Entity('sessions')
  export class Session {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Index()
    @Column({ name: 'user_id', type: 'uuid' })
    userId: string;
  
    @ManyToOne(() => User, (user) => user.sessions, {
      onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'user_id' })
    user: User;
  
    /**
     * The raw session token will only live in the HttpOnly cookie.
     * The DB stores only a hash of that token.
     */
    @Index({ unique: true })
    @Column({ name: 'session_token_hash', type: 'text' })
    sessionTokenHash: string;
  
    @Column({ name: 'user_agent', type: 'text', nullable: true })
    userAgent: string | null;
  
    @Column({ name: 'ip_address', type: 'varchar', length: 100, nullable: true })
    ipAddress: string | null;
  
    @Column({ name: 'expires_at', type: 'timestamptz' })
    expiresAt: Date;
  
    @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
    revokedAt: Date | null;
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  }