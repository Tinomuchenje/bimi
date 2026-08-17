export interface Violation {
  file: string;
  line: number;
  rule: string;
  declared: string[];
  detected: string[];
  fix: string;
}

export interface CheckResult {
  status: 'pass' | 'fail';
  violations: Violation[];
}

export interface CheckReport {
  status: 'pass' | 'fail';
  checks: {
    typecheck: CheckResult;
    side_effect_audit: CheckResult;
  };
}
