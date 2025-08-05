import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { ReportParameter } from './report-parameter.entity';
import { ReportResultMapping } from './report-result-mapping.entity';

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn({ name: 'id' })
  id!: number;

  @Column({ name: 'name', type: 'varchar' })
  name!: string;

  @Column({ name: 'label', type: 'varchar' })
  label!: string;

  @Column({ name: 'end_point', type: 'varchar' })
  endPoint!: string;

  @Column({ name: 'query', type: 'text' })
  query!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date;

  @Column({ name: 'created_by', type: 'varchar' })
  createdBy!: string;

  @Column({ name: 'updated_by', type: 'varchar' })
  updatedBy!: string;

  @Column({ name: 'deleted_by', type: 'varchar', nullable: true })
  deletedBy?: string;

  @Column({ name: 'order_no' })
  orderNo!: number;

  @OneToMany(() => ReportParameter, (param: ReportParameter) => param.Report)
  parameter?: ReportParameter[];

  @OneToMany(() => ReportResultMapping, (result: ReportResultMapping) => result.Report)
  result?: ReportResultMapping[];
}
