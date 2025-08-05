import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';
import { Report } from './entities/report.entity';
import { ReportParameter } from './entities/report-parameter.entity';

@Module({
  // imports: [TypeOrmModule.forFeature([Report, ReportParameter])],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {
  static register(entities: any[] = []): DynamicModule {
    const reportEntity = entities[0] || Report;
    const reportParamEntity = entities[1] || ReportParameter;

    return {
      module: ReportModule,
      imports: [TypeOrmModule.forFeature([reportEntity, reportParamEntity])],
      controllers: [ReportController],
      providers: [
        ReportService,
        { provide: 'REPORT_ENTITY', useValue: reportEntity },
        { provide: 'REPORT_PARAM_ENTITY', useValue: reportParamEntity },
      ],
      exports: [ReportService],
    };
  }
}