import type { AuditEvent, CaseRecord, Evidence } from "@/types/evidence";

export const STORAGE_KEY = "evichain-prototype-v1";
export const CASES_KEY = "evichain-cases-v1";
export const AUTH_KEY = "evichain-session-v1";

export const EVIDENCE_OWNERS = [
  "Digital Forensics",
  "Security Operations",
  "Legal Review",
  "External Examiner",
] as const;

export const initialEvidence: Evidence[] = [
  {
    id: "EV-2048",
    name: "incident-video-042.mp4",
    type: "Video",
    owner: "Digital Forensics",
    status: "Verified",
    hash: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    size: "284 MB",
    registeredAt: "2026-08-25T09:14:00.000Z",
    custody: [
      {
        id: "c1",
        action: "Verified",
        actor: "A. Sharma",
        note: "SHA-256 matched registered fingerprint",
        timestamp: "2026-08-25T09:32:00.000Z",
      },
      {
        id: "c2",
        action: "Transferred",
        actor: "R. Gupta",
        note: "Moved to secure review vault",
        timestamp: "2026-08-25T09:21:00.000Z",
      },
      {
        id: "c3",
        action: "Registered",
        actor: "A. Sharma",
        note: "Original evidence registered",
        timestamp: "2026-08-25T09:14:00.000Z",
      },
    ],
  },
  {
    id: "EV-2047",
    name: "system-logs.zip",
    type: "Archive",
    owner: "Security Operations",
    status: "Pending",
    hash: "60303ae22b9988610f0d7c0e8f7a5bb7c9e2af3b7f3f67c7aa7b2d7c4a10c1de",
    size: "18.4 MB",
    registeredAt: "2026-08-24T16:40:00.000Z",
    custody: [
      {
        id: "c4",
        action: "Registered",
        actor: "N. Verma",
        note: "Awaiting independent verification",
        timestamp: "2026-08-24T16:40:00.000Z",
      },
    ],
  },
  {
    id: "EV-2046",
    name: "device-image.dd",
    type: "Disk image",
    owner: "Digital Forensics",
    status: "Flagged",
    hash: "1aa8c2e1d4f7b9a20f3c8e6d2b1a4c7e8f5d0c3b6a9e2f1d4c7b8a0e5f2d9c1e",
    size: "1.2 TB",
    registeredAt: "2026-08-24T11:08:00.000Z",
    custody: [
      {
        id: "c5",
        action: "Flagged",
        actor: "Integrity Bot",
        note: "Observed hash differs from registered fingerprint",
        timestamp: "2026-08-24T11:12:00.000Z",
      },
    ],
  },
];

export const initialAudit: AuditEvent[] = [
  {
    id: "a1",
    action: "Evidence verified",
    actor: "A. Sharma",
    detail: "EV-2048 · SHA-256 match",
    timestamp: "2026-08-25T09:32:00.000Z",
  },
  {
    id: "a2",
    action: "Custody transferred",
    actor: "R. Gupta",
    detail: "EV-2048 · Secure review vault",
    timestamp: "2026-08-25T09:21:00.000Z",
  },
  {
    id: "a3",
    action: "Evidence registered",
    actor: "N. Verma",
    detail: "EV-2047 · system-logs.zip",
    timestamp: "2026-08-24T16:40:00.000Z",
  },
];

export const initialCases: CaseRecord[] = [
  {
    id: "CASE-2026-014",
    title: "Unauthorized access investigation",
    description:
      "Review of endpoint activity and recorded footage related to a suspected unauthorized access event.",
    status: "Active",
    priority: "High",
    createdAt: "2026-08-22T08:30:00.000Z",
    updatedAt: "2026-08-25T09:32:00.000Z",
    lead: "A. Sharma",
    evidenceIds: ["EV-2048", "EV-2047", "EV-2046"],
  },
  {
    id: "CASE-2026-013",
    title: "Vendor credential review",
    description:
      "Evidence package relating to third-party credential use and access policy compliance.",
    status: "Review",
    priority: "Medium",
    createdAt: "2026-08-18T11:15:00.000Z",
    updatedAt: "2026-08-23T14:20:00.000Z",
    lead: "R. Gupta",
    evidenceIds: [],
  },
  {
    id: "CASE-2026-009",
    title: "Archived policy dispute",
    description:
      "Closed evidence review concerning a previous access-control policy dispute.",
    status: "Closed",
    priority: "Low",
    createdAt: "2026-07-12T10:00:00.000Z",
    updatedAt: "2026-08-01T16:00:00.000Z",
    lead: "N. Verma",
    evidenceIds: [],
  },
];
