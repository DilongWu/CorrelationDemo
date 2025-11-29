export interface RegressionEvent {
  id: string;
  service: string;
  environment: string;
  region: string;
  datacenter: string;
  timestamp: string;
  series: string;
  deviationPct: number;
  sensitivity: number;
  metricType: string;
  severity: number;
  status: string;
  title?: string;
}

export interface CandidateEvent {
  incidentId?: number;
  severity?: number;
  status?: string;
  frontEndCategoryName?: string;
  owningServiceName?: string;
  owningTeamName?: string;
  type?: string;
  datacenter?: string | null;
  isCustomerImpacting?: boolean;
  tsgId?: string | null;
  sourceId?: string;
  sourceLink?: string;
  title?: string;
  timeOfEvent?: string;
  hash?: string;
  timelineHash?: string;
  // Add other potential fields if needed
  [key: string]: unknown;
}

export interface CandidateFactors {
  temporalProximity: number;
  spatialConsistency: number;
  serviceConsistency: number;
  environmentConsistency: number;
  eventMagnitude: number;
  metricSensitivity: number;
  textRelevance: number;
  additionalFactors: Record<string, unknown>;
}

export interface Candidate {
  event: CandidateEvent;
  confidence: number;
  factors: CandidateFactors;
  explanation: string;
}

export interface AiSummary {
  analysis: string;
  supportingSignals: string[];
  confidence: number;
  model: string;
  generatedAt: string;
}

export interface CorrelationResult {
  regression: RegressionEvent;
  candidates: {
    [key: string]: Candidate[];
  };
  aiSummary?: AiSummary;
  retention?: string;
  classification?: string;
  createdBy?: string;
  version?: string;
  correlationTimestamp?: string;
}
