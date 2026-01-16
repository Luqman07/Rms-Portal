export interface ImportFailure {
  row: number;
  admissionNo: string;
  reason: string;
}

export interface ImportSummary {
  total: number;
  created: number;
  failed: number;
  failures: ImportFailure[];
}
