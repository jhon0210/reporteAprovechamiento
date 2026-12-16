import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { CargoOrmEntity } from './cargo.orm-entity';
import { RolOrmEntity } from './rol.orm-entity';

@Entity({ name: 'usuarios' })
export class UsuarioOrmEntity {
  @PrimaryGeneratedColumn('identity', { name: 'id_user', generatedIdentity: 'BY DEFAULT' })
  id!: number;

  @Column({ name: 'nomUser', type: 'varchar' })
  nomUser!: string;

  @Column({ name: 'apeUser', type: 'varchar' })
  apeUser!: string;

  @Column({ name: 'usuario', type: 'varchar' })
  usuario!: string;

  @Column({ name: 'clave', type: 'varchar' })
  clave!: string;

  // bigint: las cédulas pueden superar el rango de int4. El driver lo entrega como string.
  @Column({ name: 'cedula', type: 'bigint' })
  cedula!: string;

  @Column({ name: 'id_perfil', type: 'int' })
  idPerfil!: number;

  @Column({ name: 'id_cargo', type: 'int', nullable: true })
  idCargo!: number | null;

  @ManyToOne(() => RolOrmEntity)
  @JoinColumn({ name: 'id_perfil' })
  perfil?: RolOrmEntity;

  @ManyToOne(() => CargoOrmEntity, { nullable: true })
  @JoinColumn({ name: 'id_cargo' })
  cargo?: CargoOrmEntity | null;
}
