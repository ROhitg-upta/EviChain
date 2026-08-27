export type EvidenceStatus = "Verified" | "Pending" | "Flagged";

export type CaseStatus = "Active" | "Review" | "Closed";

export type CasePriority = "High" | "Medium" | "Low";

export type CustodyEvent = {
  id: string;
  action: string;
  actor: string;
  note: string;
  timestamp: string;
};

export type Evidence = {
  id: string;
  name: string;
  type: string;
  owner: string;
  status: EvidenceStatus;
  hash: string;
  size: string;
  registeredAt: string;
  custody: CustodyEvent[];
};

export type AuditEvent = {
  id: string;
  action: string;
  actor: string;
  detail: string;
  timestamp: string;
};

export type CaseRecord = {
  id: string;
  title: string;
  description: string;
  status: CaseStatus;
  priority: CasePriority;
  createdAt: string;
  updatedAt: string;
  lead: string;
  evidenceIds: string[];
};

export type RegistryState = {
  evidence: Evidence[];
  audit: AuditEvent[];
};
