import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'ecas' })
export class EcaOrmEntity {
  @PrimaryGeneratedColumn('identity', { name: 'id_eca', generatedIdentity: 'BY DEFAULT' })
  id!: number;

  @Column({ name: 'nomEca', type: 'varchar' })
  nomEca!: string;

  @Column({ name: 'direccion', type: 'varchar', nullable: true })
  direccion!: string;

  @Column({ name: 'comuna', type: 'varchar', nullable: true })
  comuna!: string;

  @Column({ name: 'estado', type: 'varchar', nullable: true })
  estado!: string;

  @Column({ name: 'categoria', type: 'varchar', nullable: true })
  categoria!: string;

  @Column({ name: 'ruta', type: 'varchar', nullable: true })
  ruta!: string;

  @Column({ name: 'macroruta', type: 'varchar', nullable: true })
  macroruta!: string;
}
