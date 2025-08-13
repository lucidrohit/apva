export type ReportJobState = {
  status: "pending" | "complete" | "error";
  domain: string;
  startedAt: number;
  updatedAt: number;
  result?: any;
  error?: string;
  payload?: any;
};

// Persist across HMR/dev reloads by storing on globalThis
const globalAny = globalThis as unknown as {
  __APVA_REPORT_JOBS__?: Map<string, ReportJobState>;
};
export const reportJobs: Map<string, ReportJobState> =
  globalAny.__APVA_REPORT_JOBS__ || new Map<string, ReportJobState>();
globalAny.__APVA_REPORT_JOBS__ = reportJobs;
