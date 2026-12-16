import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { EcaOrmEntity } from './eca.orm-entity';

@Entity({ name: 'recuperadores' })
export class RecuperadorOrmEntity {
  @PrimaryGeneratedColumn('identity', { name: 'id_recuperador', generatedIdentity: 'BY DEFAULT' })
  id!: number;

  @Column({ name: 'nombre', type: 'varchar' })
  nombre!: string;

  @Column({ name: 'apellido', type: 'varchar' })
  apellido!: string;

  @Column({ name: 'cedula', type: 'varchar', length: 12 })
  cedula!: string;

  @Column({ name: 'id_eca', type: 'int' })
  idEca!: number;

  @Column({ name: 'bancarizado', type: 'boolean', default: false })
  bancarizado!: boolean;

  @Column({ name: 'estado', type: 'varchar', default: 'ACTIVO' })
  estado!: string;

  @ManyToOne(() => EcaOrmEntity)
  @JoinColumn({ name: 'id_eca' })
  eca?: EcaOrmEntity;
}
