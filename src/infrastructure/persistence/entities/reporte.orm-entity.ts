import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { EcaOrmEntity } from './eca.orm-entity';
import { MaterialOrmEntity } from './material.orm-entity';

@Entity({ name: 'matReportado' })
export class ReporteOrmEntity {
  // El consecutivo lo entrega la secuencia matReportado_consecutivo_seq (DEFAULT nextval).
  @PrimaryGeneratedColumn({ name: 'consecutivo', type: 'int' })
  consecutivo!: number;

  @Column({ name: 'id_mat', type: 'int' })
  idMat!: number;

  @Column({ name: 'cantidad', type: 'float' })
  cantidad!: number;

  @Column({ name: 'valor', type: 'int' })
  valor!: number;

  @Column({ name: 'id_user', type: 'int' })
  idUser!: number;

  @Column({ name: 'id_eca', type: 'int' })
  idEca!: number;

  @Column({ name: 'id_recuperador', type: 'int', nullable: true })
  idRecuperador!: number | null;

  @Column({ name: 'FechaRegistro', type: 'date' })
  fechaRegistro!: string;

  @Column({ name: 'FechaVenta', type: 'date', nullable: true })
  fechaVenta!: string;

  @ManyToOne(() => MaterialOrmEntity)
  @JoinColumn({ name: 'id_mat' })
  material?: MaterialOrmEntity;

  @ManyToOne(() => EcaOrmEntity)
  @JoinColumn({ name: 'id_eca' })
  eca?: EcaOrmEntity;
}
