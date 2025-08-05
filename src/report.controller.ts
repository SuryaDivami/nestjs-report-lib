import { Body, Controller, Get, HttpStatus, Param, Post, Query, Res } from '@nestjs/common';
import { ReportService } from './report.service';
import { createErrorResponse, createResponse } from './utils/response.utils';
import type { Response } from "express";
import { GenerateReportQueryDto } from './dto/generate-report-query.dto';

@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('reports_list')
  async getReports(@Res() res: Response) {
    const data =await this.reportService.getReportsList();
    return res
      .status(HttpStatus.OK)
      .json(createResponse(HttpStatus.OK, "Reports fetched successfully", { reportList: data }));
  }

  @Get(':reportId')
  async getReportDetails(@Param('reportId') reportId: string, @Res() res: Response) {
    try {
      const data = await this.reportService.getReportDetails(reportId);
      return res
        .status(HttpStatus.OK)
        .json(createResponse(HttpStatus.OK, "Reports fetched successfully", data));
    } catch (error) {
      return res
        .status(HttpStatus.NOT_FOUND)
        .json(createErrorResponse(HttpStatus.NOT_FOUND, error instanceof Error ? error.message : "Report not found"));
    }
  }

  @Post('generate/:report')
  async generate(
    @Param('report') report: string,
    @Body() body: any,
    @Query() query: GenerateReportQueryDto,
    @Res() res: Response,
  ) {
    try {
      const data = await this.reportService.generateReport(report, { ...body }, {
        page: query.page,
        limit: query.limit,
        sort: query.sort,
      });
      return res
        .status(HttpStatus.CREATED)
        .json(
          createResponse(
            HttpStatus.CREATED,
            "Report generated successfully",
            data,
          ),
        );
    } catch (error) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          createErrorResponse(
            HttpStatus.BAD_REQUEST,
            error instanceof Error
              ? error.message
              : "Report generation failed",
          ),
        );
    }
  }

  @Post('download/:report')
  async download(
    @Param('report') report: string,
    @Body() body: any,
    @Res() res: Response,
  ) {
    try {
      const csv = await this.reportService.downloadReport(report, { ...body });
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename=${report}.csv`,
      );
      return res.send(csv);
    } catch (error) {
      return res
        .status(HttpStatus.BAD_REQUEST)
        .json(
          createErrorResponse(
            HttpStatus.BAD_REQUEST,
            error instanceof Error
              ? error.message
              : "Report download failed",
          ),
        );
    }
  }  
}
