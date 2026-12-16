import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'roles' })
export class RolOrmEntity {
  @PrimaryColumn({ name: 'id_perfil', type: 'int' })
  id!: number;

  @Column({ name: 'perfil', type: 'varchar' })
  perfil!: string;
}
