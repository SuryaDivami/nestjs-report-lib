import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Report } from './report.entity';

@Entity('report_result_mapping')
export class ReportResultMapping {
  @PrimaryGeneratedColumn({ name: 'id' })
  id!: number;

  @Column({ name: 'report_id', type: 'int' })
  ReportId!: number;

  @Column({ name: 'query_parameter_name', type: 'varchar' })
  queryParameterName!: string;

  @Column({ name: 'variable_name', type: 'varchar' })
  variableName!: string;
  
  @Column({ name: 'label', type: 'varchar' })
  label!: string;

  @Column({ name: 'data_type', type: 'varchar' })
  dataType!: string;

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

  @Column({ name: 'alignment', type: 'varchar' })
  alignment!: string;

  @ManyToOne(() => Report, (report) => report.result)
  @JoinColumn({ name: 'report_id' })
  Report!: Report;
}
