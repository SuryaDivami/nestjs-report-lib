import { Injectable, NotFoundException , Inject} from '@nestjs/common';
import { DataSource, IsNull, Repository } from 'typeorm';
import { Report } from './entities/report.entity';
import { ReportParameter } from './entities/report-parameter.entity';
// import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class ReportService {
  private reportRepo: Repository<any>;
  private paramRepo: Repository<any>;

  constructor(
    private readonly dataSource: DataSource,
    @Inject('REPORT_ENTITY')
    private readonly reportEntity: typeof Report,
    @Inject('REPORT_PARAM_ENTITY')
    private readonly reportParamEntity: typeof ReportParameter,

    // @InjectRepository(AdminReport)
    // private readonly defaultReportRepo: Repository<AdminReport>,
    // @InjectRepository(AdminReportParameter)
    // private readonly defaultParamRepo: Repository<AdminReportParameter>,
  ) {
    this.reportRepo = this.dataSource.getRepository(this.reportEntity);
    this.paramRepo = this.dataSource.getRepository(this.reportParamEntity);
  }
  // private get reportRepo(): Repository<any> {
  //   return this.reportEntity === AdminReport
  //     ? this.defaultReportRepo
  //     : this.defaultReportRepo.manager.getRepository(this.reportEntity);
  // }

  // private get paramRepo(): Repository<any> {
  //   return this.reportParamEntity === AdminReportParameter
  //     ? this.defaultParamRepo
  //     : this.defaultParamRepo.manager.getRepository(this.reportParamEntity);
  // }

  async getReportsList() {
    const repo = this.reportRepo;
    const reports = await repo.find({
      select: ['id', 'name', 'label'],
      where: { deletedAt: IsNull() },
      order: { orderNo: 'ASC' },
    });
    return reports;
  }

  async getReportDetails(reportId: string) {
    const repo = this.reportRepo;
    const report = await repo.findOne({
      where: { id: parseInt(reportId), deletedAt: IsNull() },
      relations: ['parameters','results']
    });
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    report.parameters = report.parameters?.sort((a: { orderNo: number; }, b: { orderNo: number; }) => a.orderNo - b.orderNo);
    const parameters = await Promise.all((report.parameters || []).map(async (parameter: { inputFieldType: string; optionType: string; option: { data: { label: string; value: string; }[]; raw_query: any; }; parameterName: any; label: any; dataType: any; }) => {
      let options: { label: string; value: string; }[] = [];

      if (parameter.inputFieldType === 'SelectBox') {
        if (parameter.optionType === 'raw') {
          options = parameter.option.data;
        } else if (parameter.optionType === 'query') {
          const query = parameter.option.raw_query;
          options = await this.dataSource.query(query);
        }
      }
      return {
        name: parameter.parameterName,
        label: parameter.label,
        dataType: parameter.dataType,
        options: options || [],
      };
    }));
    const results = (report.results || []).map((result: { queryParameterName: any; label: any; dataType: any; alignment: any; }) => ({
      name: result.queryParameterName,
      label: result.label,
      dataType: result.dataType,
      alignment: result.alignment,
    }));
    return { endPoint: report.endPoint, parameterList: parameters, resultsList: results };
  }

  private buildQuery(
    rawQuery: string,
    params: Record<string, string>,
    parameterList: ReportParameter[],
  ): string {
    let query = rawQuery;
    parameterList.forEach((param) => {
      const key = param.queryParameter;
      const value = params[param.parameterName];
      query = query.replace(
        key,
        value === '#99#' || value === undefined || value === null
          ? `NULL`
          : `'${value}'`,
      );
    });
    return query;
  }

  async generateReport(
    reportName: string,
    params: Record<string, string>,
    options: { page: number; limit: number; sort?: string },
  ): Promise<{ data: any[]; count: number }> {
    const repo = this.reportRepo;
    const report = await repo.findOne({ where: { name: reportName, deletedAt: IsNull() } });
    const parameterList = await this.paramRepo.find({ where: { adminReportId: report?.id, deletedAt: IsNull() } });
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    const mappedParams: Record<string, string> = {};
    parameterList.forEach((param) => {
      mappedParams[param.parameterName] = params[param.parameterName];
    });

    const baseQuery = this.buildQuery(report.query, mappedParams, parameterList);

    let countQuery = `SELECT COUNT(*) as count FROM (${baseQuery}) as base`;
     // Ensure no semicolon at the end of the query
    let finalQuery = baseQuery.split(/ORDER BY/i)[0];
    if (options.sort) {
      const sorts = options.sort
        .split(',')
        .map((s) => {
          const [field, ord] = s.split(':');
          return `"${field}" ${ord ? ord.toUpperCase() : 'ASC'}`;
        })
        .join(', ');
      finalQuery += ` ORDER BY ${sorts}`;
    }
    finalQuery = finalQuery.replace(';', '');
    countQuery = countQuery.replace(';', '');
    if (options.limit > 0) {
      finalQuery += ` LIMIT ${options.limit} OFFSET ${(options.page - 1) * options.limit}`;
    }
    
    const [data, countResult] = await Promise.all([
      this.dataSource.query(finalQuery),
      this.dataSource.query(countQuery),
    ]);

    return { data, count: parseInt(countResult[0].count, 10) };
  }

  async downloadReport(reportName: string, params: Record<string, string>): Promise<string> {
    const { data } = await this.generateReport(reportName, params, { page: 1, limit: 0 });
    const csv = this.convertToCsv(data);
    
    return csv;
  }

  private convertToCsv(items: any[]): string {
    if (!items || items.length === 0) return '';
    const headers = Object.keys(items[0]).join(',');
    const rows = items.map((row) => Object.values(row).join(',')).join('\n');
    return `${headers}\n${rows}`;
  }
}
