import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('passwords')
export class PasswordEntity {
  @PrimaryColumn({ type: 'varchar', length: 36 })
  id: string;

  @Column({ type: 'varchar', length: 128 })
  value: string;

  @Column({ name: 'created_at', type: 'varchar', length: 24 })
  createdAt: string;
}
