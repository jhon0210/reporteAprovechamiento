import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'cargos' })
export class CargoOrmEntity {
  @PrimaryGeneratedColumn('identity', { name: 'id_cargo', generatedIdentity: 'BY DEFAULT' })
  id!: number;

  @Column({ name: 'cargo', type: 'varchar' })
  cargo!: string;

  @Column({ name: 'estado', type: 'varchar' })
  estado!: string;
}
