"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "./auth-context";

type Status = "Verified" | "Pending" | "Flagged";


type CustodyEvent = {
  id: string;
  action: string;
  actor: string;
  note: string;
  timestamp: string;
};

type Evidence = {
  id: string;
  name: string;
  type: string;
  owner: string;
  status: Status;
  hash: string;
  size: string;
  registeredAt: string;
  custody: CustodyEvent[];
};

type AuditEvent = {
  id: string;
  action: string;
  actor: string;
  detail: string;
  timestamp: string;
};


// const { user, loading, signOut, canEdit } = useAuth();

const STORAGE_KEY = "evichain-prototype-v1";

const initialEvidence: Evidence[] = [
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
    hash: "1aa8c2e1d4f7b9a20f3c8e6d2b1a4c7e8f5d0c3b6a9e2f1d4c7b8a0e5f2d9c1",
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

const initialAudit: AuditEvent[] = [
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

function currentTime() {
  return new Date().toISOString();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function shortHash(hash: string) {
  return `${hash.slice(0, 14)}…${hash.slice(-10)}`;
}

function fileType(fileName: string) {
  const extension = fileName.split(".").pop()?.toUpperCase();
  return extension || "FILE";
}

async function calculateSha256(file: File) {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

const DEMO_STEP_LABELS: Record<number, string> = {
  1: "Review registered evidence",
  2: "Inspect the SHA-256 fingerprint",
  3: "Record a custody transfer",
  4: "Verify the original file",
  5: "Review the flagged record",
  6: "Export the audit ledger",
};

export default function Home() {
  const [evidence, setEvidence] = useState<Evidence[]>(initialEvidence);
  const [audit, setAudit] = useState<AuditEvent[]>(initialAudit);
  const [selectedId, setSelectedId] = useState(initialEvidence[0].id);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | Status>("All");
  const [notice, setNotice] = useState("Workspace ready");
  const [registerOpen, setRegisterOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [registerName, setRegisterName] = useState("");
  const [registerOwner, setRegisterOwner] = useState("Digital Forensics");
  const [registerHash, setRegisterHash] = useState("");
  const [registerFile, setRegisterFile] = useState<File | null>(null);
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  
  const [demoMode, setDemoMode] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

   useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as {
        evidence?: Evidence[];
        audit?: AuditEvent[];
      };

      if (parsed.evidence?.length) {
        setEvidence(parsed.evidence);
      }

      if (parsed.audit?.length) {
        setAudit(parsed.audit);
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ evidence, audit }),
    );
  }, [evidence, audit]);

  const selected =
    evidence.find((item) => item.id === selectedId) ?? evidence[0] ?? null;

  const filteredEvidence = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    return evidence.filter((item) => {
      const matchesSearch =
        !normalizedSearch ||
        `${item.id} ${item.name} ${item.owner} ${item.hash}`
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesFilter = filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [evidence, search, filter]);

  const verifiedCount = evidence.filter(
    (item) => item.status === "Verified",
  ).length;

  const pendingCount = evidence.filter(
    (item) => item.status === "Pending",
  ).length;

  const flaggedCount = evidence.filter(
    (item) => item.status === "Flagged",
  ).length;

  function addAudit(action: string, detail: string) {
    setAudit((items) => [
      {
        id: crypto.randomUUID(),
        action,
        actor: "Current operator",
        detail,
        timestamp: currentTime(),
      },
      ...items,
    ]);
  }

  function handleRegisterFile(event: ChangeEvent<HTMLInputElement>) {
    setRegisterFile(event.target.files?.[0] ?? null);
  }

  function handleVerifyFile(event: ChangeEvent<HTMLInputElement>) {
    setVerifyFile(event.target.files?.[0] ?? null);
  }

  function registerEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!registerName.trim()) {
      setNotice("Enter an evidence name.");
      return;
    }

    if (!/^[a-fA-F0-9]{64}$/.test(registerHash.trim())) {
      setNotice("Enter a valid 64-character SHA-256 hash.");
      return;
    }

    const timestamp = currentTime();

    const item: Evidence = {
      id: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
      name: registerName.trim(),
      type: registerFile ? fileType(registerFile.name) : "FILE",
      owner: registerOwner,
      status: "Pending",
      hash: registerHash.trim().toLowerCase(),
      size: registerFile
        ? `${(registerFile.size / 1024 / 1024).toFixed(2)} MB`
        : "Not attached",
      registeredAt: timestamp,
      custody: [
        {
          id: crypto.randomUUID(),
          action: "Registered",
          actor: "Current operator",
          note: "Evidence fingerprint added to the registry",
          timestamp,
        },
      ],
    };

    setEvidence((items) => [item, ...items]);
    setSelectedId(item.id);
    addAudit("Evidence registered", `${item.id} · ${item.name}`);

    setRegisterName("");
    setRegisterHash("");
    setRegisterFile(null);
    setRegisterOpen(false);
    setNotice(`${item.id} registered and awaiting verification.`);
  }

  async function verifyEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selected) {
      setNotice("Select an evidence record first.");
      return;
    }

    if (!verifyFile) {
      setNotice("Choose a file to verify.");
      return;
    }

    setBusy(true);
    setNotice("Calculating SHA-256 fingerprint…");

    try {
      const calculatedHash = await calculateSha256(verifyFile);
      const matches =
        calculatedHash.toLowerCase() === selected.hash.toLowerCase();

      const timestamp = currentTime();
      const custodyEvent: CustodyEvent = {
        id: crypto.randomUUID(),
        action: matches ? "Verified" : "Flagged",
        actor: "Current operator",
        note: matches
          ? "SHA-256 matched the registered fingerprint"
          : `Hash mismatch: ${shortHash(calculatedHash)}`,
        timestamp,
      };

      setEvidence((items) =>
        items.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                status: matches ? "Verified" : "Flagged",
                custody: [custodyEvent, ...item.custody],
              }
            : item,
        ),
      );

      addAudit(
        matches ? "Evidence verified" : "Evidence flagged",
        `${selected.id} · ${matches ? "SHA-256 match" : "SHA-256 mismatch"}`,
      );

      setVerifyFile(null);
      setVerifyOpen(false);
      setNotice(
        matches
          ? `${selected.id} verified successfully.`
          : `${selected.id} flagged because the hashes do not match.`,
      );
    } catch {
      setNotice("Unable to calculate the file fingerprint.");
    } finally {
      setBusy(false);
    }
  }

  function recordTransfer() {
    if (!selected) return;

    const timestamp = currentTime();
    const transfer: CustodyEvent = {
      id: crypto.randomUUID(),
      action: "Transferred",
      actor: "Current operator",
      note: "Moved to secure review vault",
      timestamp,
    };

    setEvidence((items) =>
      items.map((item) =>
        item.id === selected.id
          ? { ...item, custody: [transfer, ...item.custody] }
          : item,
      ),
    );

    addAudit("Custody transferred", `${selected.id} · Secure review vault`);
    setNotice(`${selected.id} custody transfer recorded.`);
  }

  async function copyHash() {
    if (!selected) return;

    try {
      await navigator.clipboard.writeText(selected.hash);
      setNotice("Full SHA-256 fingerprint copied.");
    } catch {
      setNotice("Clipboard access was unavailable.");
    }
  }

  function exportLedger() {
    const payload = {
      product: "EviChain",
      exportedAt: currentTime(),
      evidence,
      audit,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "evichain-audit-ledger.json";
    link.click();

    URL.revokeObjectURL(url);
    setNotice("Audit ledger exported.");
  }

  function startDemo() {
    setDemoMode(true);
    setDemoStep(1);
    setSelectedId("EV-2048");
    setNotice("Demo started: reviewing registered evidence.");
  }

  function nextDemoStep() {
    const nextStep = demoStep + 1;
    setDemoStep(nextStep);

    if (nextStep === 2) {
      setNotice("Step 2: inspect the registered SHA-256 fingerprint.");
    }

    if (nextStep === 3) {
      recordTransfer();
      setNotice("Step 3: custody transfer added to the timeline.");
    }

    if (nextStep === 4) {
      setVerifyOpen(true);
      setNotice("Step 4: select the original file for verification.");
    }

    if (nextStep === 5) {
      setSelectedId("EV-2046");
      setNotice("Step 5: flagged evidence shows an integrity mismatch.");
    }

    if (nextStep >= 6) {
      exportLedger();
      setNotice("Demo complete: audit ledger exported.");
      setDemoMode(false);
    }
  }

  function stopDemo() {
    setDemoMode(false);
    setDemoStep(0);
    setNotice("Demo mode closed.");
  }

  return (
    <main className="evichain-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">E</span>
          <div>
            <strong>EviChain</strong>
            <small>Evidence integrity network</small>
          </div>
        </div>

       <div className="topbar-right">
  <a href="/case" className="portal-link">
    Case intelligence ↗
  </a>

  <a
    href="/verify"
    className="portal-link"
    target="_blank"
    rel="noreferrer"
  >
    Public verify ↗
  </a>
  <a href="/case" className="portal-link">
  Case intelligence ↗
</a>

<a href="/verify" className="portal-link">
  Verify portal ↗
</a>

  <span className="secure-status">
    <span className="status-dot" />
    System secure
  </span>

  <span className="operator">CO</span>
</div>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">CONTROL CENTER / AUGUST 25, 2026</p>
          <h1>
            Evidence you can <em>prove.</em>
          </h1>
          <p className="hero-copy">
            Register, verify, and trace digital evidence with a defensible
            chain of custody.
          </p>
        </div>

        <div className="hero-actions">
          <button className="button button-demo" onClick={startDemo}>
            Start presentation demo
          </button>
          <button
            className="button button-secondary"
            onClick={() => setVerifyOpen(true)}
          >
            Verify evidence
          </button>
          <button
            className="button button-primary"
            onClick={() => setRegisterOpen(true)}
          >
            + Register evidence
          </button>
        </div>
      </section>

      <section className="stats-grid">
        <div className="stat-card">
          <span>REGISTERED EVIDENCE</span>
          <strong>{String(evidence.length).padStart(2, "0")}</strong>
          <small>All records</small>
        </div>

        <div className="stat-card">
          <span>VERIFIED</span>
          <strong className="green">
            {String(verifiedCount).padStart(2, "0")}
          </strong>
          <small>Integrity confirmed</small>
        </div>

        <div className="stat-card">
          <span>AWAITING REVIEW</span>
          <strong className="amber">
            {String(pendingCount).padStart(2, "0")}
          </strong>
          <small>Needs verification</small>
        </div>

        <div className="stat-card">
          <span>FLAGGED</span>
          <strong className="red">
            {String(flaggedCount).padStart(2, "0")}
          </strong>
          <small>Requires attention</small>
        </div>
      </section>

      <section className="workspace">
        <div className="panel registry-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">EVIDENCE REGISTRY</p>
              <h2>All evidence</h2>
            </div>

            <button
              className="refresh-button"
              onClick={() => setNotice("Registry is up to date.")}
              aria-label="Refresh registry"
            >
              ↻
            </button>
          </div>

          <div className="toolbar">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by ID, name, hash…"
              aria-label="Search evidence"
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as "All" | Status)
              }
              aria-label="Filter evidence"
            >
              <option>All</option>
              <option>Verified</option>
              <option>Pending</option>
              <option>Flagged</option>
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Evidence</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvidence.map((item) => (
                  <tr
                    key={item.id}
                    className={selected?.id === item.id ? "active-row" : ""}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <td>
                      <div className="file-cell">
                        <span className="file-icon">
                          {item.type === "Video"
                            ? "▶"
                            : item.type === "Archive"
                              ? "▣"
                              : "◈"}
                        </span>
                        <div>
                          <strong>{item.name}</strong>
                          <small>
                            {item.id} · {item.size}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{item.owner}</td>
                    <td>
                      <span className={`status ${item.status.toLowerCase()}`}>
                        <span />
                        {item.status}
                      </span>
                    </td>
                    <td>{formatDate(item.registeredAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredEvidence.length === 0 && (
              <p className="empty-state">
                No evidence matches the current search or filter.
              </p>
            )}
          </div>
        </div>

        <aside className="panel detail-panel">
          {selected ? (
            <>
              <div className="detail-heading">
                <div>
                  <p className="eyebrow">RECORD {selected.id}</p>
                  <h2>{selected.name}</h2>
                </div>

                <span className={`status ${selected.status.toLowerCase()}`}>
                  <span />
                  {selected.status}
                </span>
              </div>

              <div className="hash-card">
                <span>SHA-256 FINGERPRINT</span>
                <code>{shortHash(selected.hash)}</code>
                <button onClick={copyHash}>Copy full hash</button>
              </div>

              <div className="detail-actions">
                <button
                  className="button button-primary small-button"
                  onClick={() => setVerifyOpen(true)}
                >
                  Verify hash
                </button>
                <button
                  className="button button-secondary small-button"
                  onClick={recordTransfer}
                >
                  Record transfer
                </button>
              </div>

              <div className="timeline">
                <div className="timeline-heading">
                  <h3>Custody timeline</h3>
                  <span>{selected.custody.length} events</span>
                </div>

                {selected.custody.map((event) => (
                  <div className="timeline-event" key={event.id}>
                    <span
                      className={`timeline-line ${event.action.toLowerCase()}`}
                    />
                    <div>
                      <strong>{event.action}</strong>
                      <small>
                        {event.actor} · {formatDate(event.timestamp)}
                      </small>
                      <p>{event.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="empty-state">Select an evidence record.</p>
          )}
        </aside>
      </section>

      <section className="panel audit-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">IMMUTABLE ACTIVITY</p>
            <h2>Audit ledger</h2>
          </div>

          <button
            className="button button-secondary small-button"
            onClick={exportLedger}
          >
            Export ledger ↓
          </button>
        </div>

        <div className="audit-list">
          {audit.slice(0, 8).map((event) => (
            <div className="audit-row" key={event.id}>
              <span className="audit-check">✓</span>
              <div>
                <strong>{event.action}</strong>
                <small>
                  {event.actor} · {formatDate(event.timestamp)}
                </small>
              </div>
              <code>{event.detail}</code>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <span>● {notice}</span>
        <span>EviChain prototype · Browser-local workspace</span>
      </footer>

      {registerOpen && (
        <div className="modal-backdrop" onClick={() => setRegisterOpen(false)}>
          <form
            className="modal"
            onSubmit={registerEvidence}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">NEW RECORD</p>
                <h2>Register evidence</h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setRegisterOpen(false)}
              >
                ×
              </button>
            </div>

            <label>
              Evidence name
              <input
                value={registerName}
                onChange={(event) => setRegisterName(event.target.value)}
                placeholder="e.g. interview-recording.mp4"
              />
            </label>

            <label>
              Owner
              <select
                value={registerOwner}
                onChange={(event) => setRegisterOwner(event.target.value)}
              >
                <option>Digital Forensics</option>
                <option>Security Operations</option>
                <option>Legal Review</option>
                <option>External Examiner</option>
              </select>
            </label>

            <label>
              SHA-256 fingerprint
              <input
                value={registerHash}
                onChange={(event) => setRegisterHash(event.target.value)}
                placeholder="64-character hexadecimal hash"
                maxLength={64}
              />
            </label>

            <label>
              Original file
              <input type="file" onChange={handleRegisterFile} />
            </label>

            <button className="button button-primary" type="submit">
              Register record
            </button>
          </form>
        </div>
      )}

      {verifyOpen && (
        <div className="modal-backdrop" onClick={() => setVerifyOpen(false)}>
          <form
            className="modal"
            onSubmit={verifyEvidence}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">INTEGRITY CHECK</p>
                <h2>Verify {selected?.id ?? "evidence"}</h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setVerifyOpen(false)}
              >
                ×
              </button>
            </div>

            <p className="modal-description">
              Choose a file. EviChain will calculate its SHA-256 fingerprint
              in your browser and compare it with the registered value.
            </p>

            <input type="file" onChange={handleVerifyFile} />

            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? "Calculating…" : "Calculate and verify"}
            </button>
          </form>
        </div>
      )}

      {demoMode && (
        <div className="demo-panel">
          <div>
            <span className="eyebrow">PRESENTATION MODE</span>
            <strong>{DEMO_STEP_LABELS[Math.min(demoStep, 6)]}</strong>
            <small>Step {Math.min(demoStep, 6)} of 6</small>
          </div>

          <div className="demo-actions">
            <button
              className="button button-secondary small-button"
              onClick={stopDemo}
            >
              Exit demo
            </button>

            <button
              className="button button-primary small-button"
              onClick={nextDemoStep}
            >
              {demoStep >= 5 ? "Finish demo" : "Next step →"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}