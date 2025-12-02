export enum Priority {
  High = 'Alta',
  Medium = 'Media',
  Low = 'Baja'
}

export interface TestCase {
  id: string;
  summary: string;
  description: string;
  preconditions: string;
  steps: string[];
  expectedResult: string;
  priority: Priority;
  isSelected?: boolean;
}

export interface GeneratedResponse {
  testCases: TestCase[];
}

export type ExportFormat = 'CSV' | 'JSON';

export interface JiraConfig {
  domain: string;
  email: string;
  apiToken: string;
  projectKey: string;
  issueType: string;
}