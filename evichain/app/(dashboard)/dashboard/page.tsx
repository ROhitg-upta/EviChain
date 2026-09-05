"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { useHydrationEffect } from "@/hooks/use-hydration-effect";
import { useAuth } from "@/lib/auth-context";
import {
  EVIDENCE_OWNERS,
  initialAudit,
  initialEvidence,
} from "@/lib/constants";
import { readRegistry, writeRegistry } from "@/lib/storage";
import {
  calculateSha256,
  currentTime,
  downloadJson,
  fileType,
  formatDate,
  formatFileSize,
  isSha256,
  shortHash,
} from "@/lib/utils";
import type {
  AuditEvent,
  CustodyEvent,
  Evidence,
  EvidenceStatus,
} from "@/types/evidence";

type Status = EvidenceStatus;

const MAX_HASHABLE_BYTES = 2 * 1024 * 1024 * 1024;


const DEMO_STEP_LABELS: Record<number, string> = {
  1: "Review registered evidence",
  2: "Inspect the SHA-256 fingerprint",
  3: "Record a custody transfer",
  4: "Verify the original file",
  5: "Review the flagged record",
  6: "Export the audit ledger",
};

export default function DashboardPage() {
  const { user, canEdit } = useAuth();
  const operator = user?.name ?? "Current operator";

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
  const [progress, setProgress] = useState(0);
  const [demoMode, setDemoMode] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  useHydrationEffect(() => {
    const parsed = readRegistry();

    if (!parsed) return;

    if (parsed.evidence?.length) {
      setEvidence(parsed.evidence);
    }

    if (parsed.audit?.length) {
      setAudit(parsed.audit);
    }
  });

  useEffect(() => {
    writeRegistry({ evidence, audit });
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
        actor: operator,
        detail,
        timestamp: currentTime(),
      },
      ...items,
    ]);
  }

  async function handleRegisterFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setRegisterFile(file);

    if (!file) return;

    if (file.size > MAX_HASHABLE_BYTES) {
      setNotice(
        `${file.name} is ${formatFileSize(file.size)} — too large to hash in the browser. Paste the fingerprint instead.`,
      );
      return;
    }

    if (!registerName.trim()) {
      setRegisterName(file.name);
    }

    setBusy(true);
    setProgress(0);
    setNotice(`Fingerprinting ${file.name}…`);

    try {
      const hash = await calculateSha256(file, setProgress);
      setRegisterHash(hash);
      setNotice("Fingerprint calculated from the attached file.");
    } catch {
      setNotice("Unable to read that file. Enter the fingerprint manually.");
    } finally {
      setBusy(false);
      setProgress(0);
    }
  }

  function handleVerifyFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (file && file.size > MAX_HASHABLE_BYTES) {
      setVerifyFile(null);
      setNotice(
        `${file.name} is ${formatFileSize(file.size)} — too large to hash in the browser.`,
      );
      return;
    }

    setVerifyFile(file);
  }

  function registerEvidence(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canEdit) {
      setNotice("Auditors have read-only access to the registry.");
      return;
    }

    if (!registerName.trim()) {
      setNotice("Enter an evidence name.");
      return;
    }

    if (!isSha256(registerHash)) {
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
      size: registerFile ? formatFileSize(registerFile.size) : "Not attached",
      registeredAt: timestamp,
      custody: [
        {
          id: crypto.randomUUID(),
          action: "Registered",
          actor: operator,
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

    if (!canEdit) {
      setNotice("Auditors have read-only access to the registry.");
      return;
    }

    if (!selected) {
      setNotice("Select an evidence record first.");
      return;
    }

    if (!verifyFile) {
      setNotice("Choose a file to verify.");
      return;
    }

    setBusy(true);
    setProgress(0);
    setNotice("Calculating SHA-256 fingerprint…");

    try {
      const calculatedHash = await calculateSha256(verifyFile, setProgress);
      const matches =
        calculatedHash.toLowerCase() === selected.hash.toLowerCase();

      const timestamp = currentTime();
      const custodyEvent: CustodyEvent = {
        id: crypto.randomUUID(),
        action: matches ? "Verified" : "Flagged",
        actor: operator,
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
      setProgress(0);
    }
  }

  function recordTransfer() {
    if (!selected) return;

    if (!canEdit) {
      setNotice("Auditors have read-only access to the registry.");
      return;
    }

    const timestamp = currentTime();
    const transfer: CustodyEvent = {
      id: crypto.randomUUID(),
      action: "Transferred",
      actor: operator,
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
    downloadJson("evichain-audit-ledger.json", {
      product: "EviChain",
      exportedAt: currentTime(),
      evidence,
      audit,
    });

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
    <>
      <Breadcrumbs
        items={[{ href: "/", label: "EviChain" }, { label: "Control center" }]}
      />

      <main className="evichain-shell">
        <header className="topbar">
          <div className="brand">
            <span className="brand-mark">E</span>
            <div>
              <strong>Control center</strong>
              <small>Evidence integrity network</small>
            </div>
          </div>

          <div className="topbar-right">
            <Link href="/cases" className="portal-link">
              Case intelligence ↗
            </Link>

            <Link href="/verify" className="portal-link">
              Public verify ↗
            </Link>

            <span className="secure-status">
              <span className="status-dot" />
              System secure
            </span>

            <span className="operator">{user?.initials ?? "CO"}</span>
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
                {EVIDENCE_OWNERS.map((owner) => (
                  <option key={owner}>{owner}</option>
                ))}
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

            {busy && (
              <progress
                className="hash-progress"
                value={progress}
                max={1}
                aria-label="Fingerprinting progress"
              />
            )}

            <button
              className="button button-primary"
              type="submit"
              disabled={busy}
            >
              {busy ? "Fingerprinting…" : "Register record"}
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

            {busy && (
              <progress
                className="hash-progress"
                value={progress}
                max={1}
                aria-label="Verification progress"
              />
            )}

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
    </>
  );
}