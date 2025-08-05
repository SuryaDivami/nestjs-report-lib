
// import { AdminReport } from "./admin-report.entity";
// import { AdminReportParameter } from "./admin-report-parameter.entity";
// import { AdminReportsResultsMappings } from "./admin-report-result-mapping.entity";

export * from "./report.entity";
export * from "./report-parameter.entity";
export * from "./report-result-mapping.entity";

export const entities = [
  require("./admin-report.entity").AdminReport,
  require("./admin-report-parameter.entity").AdminReportParameter,
  require("./admin-report-result-mapping.entity").AdminReportsResultsMappings,
];
