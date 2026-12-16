import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'materiales' })
export class MaterialOrmEntity {
  @PrimaryGeneratedColumn('identity', { name: 'id_mat', generatedIdentity: 'BY DEFAULT' })
  id!: number;

  @Column({ name: 'codigo', type: 'int' })
  codigo!: number;

  @Column({ name: 'nomMaterial', type: 'varchar' })
  nomMaterial!: string;
}
