"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { useHydrationEffect } from "@/hooks/use-hydration-effect";
import { initialCases, initialEvidence } from "@/lib/constants";
import { readCases, readEvidence, writeCases } from "@/lib/storage";
import {
  currentTime,
  downloadJson,
  formatDate,
  shortHash as fullShortHash,
} from "@/lib/utils";
import type { CaseRecord, CaseStatus, Evidence } from "@/types/evidence";

const defaultEvidence: Evidence[] = initialEvidence;
const defaultCases: CaseRecord[] = initialCases;

function shortHash(hash: string) {
  return fullShortHash(hash, 12, 8);
}

export default function CasePage() {
  const [evidence, setEvidence] = useState<Evidence[]>(defaultEvidence);
  const [caseRecords, setCaseRecords] =
    useState<CaseRecord[]>(defaultCases);
  const [selectedCaseId, setSelectedCaseId] = useState(defaultCases[0].id);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | CaseStatus>("All");
  const [notice, setNotice] = useState("Case intelligence workspace ready");

  useHydrationEffect(() => {
    const storedEvidence = readEvidence();
    const storedCases = readCases();

    if (storedEvidence.length) {
      setEvidence(storedEvidence);
    }

    if (storedCases?.length) {
      setCaseRecords(storedCases);
    }
  });

  useEffect(() => {
    writeCases(caseRecords);
  }, [caseRecords]);

  const visibleCases = useMemo(() => {
    const query = search.trim().toLowerCase();

    return caseRecords.filter((item) => {
      const matchesSearch =
        !query ||
        `${item.id} ${item.title} ${item.description} ${item.lead}`
          .toLowerCase()
          .includes(query);

      const matchesFilter = filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [caseRecords, search, filter]);

  const selectedCase =
    caseRecords.find((item) => item.id === selectedCaseId) ??
    caseRecords[0];

  const linkedEvidence = evidence.filter((item) =>
    selectedCase.evidenceIds.includes(item.id),
  );

  const availableEvidence = evidence.filter(
    (item) => !selectedCase.evidenceIds.includes(item.id),
  );

  const verifiedCount = linkedEvidence.filter(
    (item) => item.status === "Verified",
  ).length;

  const pendingCount = linkedEvidence.filter(
    (item) => item.status === "Pending",
  ).length;

  const flaggedCount = linkedEvidence.filter(
    (item) => item.status === "Flagged",
  ).length;

  function linkEvidence() {
    if (!selectedEvidenceId) {
      setNotice("Choose an evidence record to link.");
      return;
    }

    if (selectedCase.evidenceIds.includes(selectedEvidenceId)) {
      setNotice("This evidence is already linked to the case.");
      return;
    }

    const selectedEvidence = evidence.find(
      (item) => item.id === selectedEvidenceId,
    );

    setCaseRecords((items) =>
      items.map((item) =>
        item.id === selectedCase.id
          ? {
              ...item,
              evidenceIds: [...item.evidenceIds, selectedEvidenceId],
              updatedAt: currentTime(),
            }
          : item,
      ),
    );

    setSelectedEvidenceId("");
    setNotice(
      `${selectedEvidence?.id ?? "Evidence"} linked to ${selectedCase.id}.`,
    );
  }

  function unlinkEvidence(evidenceId: string) {
    setCaseRecords((items) =>
      items.map((item) =>
        item.id === selectedCase.id
          ? {
              ...item,
              evidenceIds: item.evidenceIds.filter(
                (id) => id !== evidenceId,
              ),
              updatedAt: currentTime(),
            }
          : item,
      ),
    );

    setNotice(`${evidenceId} removed from this case.`);
  }

  function exportPack() {
    downloadJson(`${selectedCase.id.toLowerCase()}-evidence-pack.json`, {
      product: "EviChain",
      generatedAt: currentTime(),
      case: selectedCase,
      evidence: linkedEvidence,
      integrity: {
        total: linkedEvidence.length,
        verified: verifiedCount,
        pending: pendingCount,
        flagged: flaggedCount,
      },
    });

    setNotice("Evidence pack generated.");
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { href: "/", label: "EviChain" },
          { href: "/dashboard", label: "Control center" },
          { label: "Case intelligence" },
        ]}
      />

      <main className="case-shell">
      <header className="case-topbar">
        <Link className="case-brand" href="/dashboard">
          <span className="brand-mark">E</span>
          <span>
            <strong>EviChain</strong>
            <small>Case intelligence workspace</small>
          </span>
        </Link>

        <nav className="case-nav">
          <Link href="/dashboard">Control center</Link>
          <Link href="/verify">Verify portal</Link>

          <span className="secure-status">
            <span className="status-dot" />
            Secure workspace
          </span>
        </nav>
      </header>

      <section className="case-hero">
        <div>
          <p className="eyebrow">CASE INTELLIGENCE / PRESENTATION VIEW</p>
          <h1>Turn evidence into a defensible case.</h1>
          <p>
            Organize related evidence, surface integrity risks, and export a
            review-ready evidence pack.
          </p>
        </div>

        <button className="button button-primary" onClick={exportPack}>
          Generate evidence pack ↓
        </button>
      </section>

      <section className="case-layout">
        <aside className="case-list-panel">
          <div className="case-list-heading">
            <div>
              <p className="eyebrow">CASE REGISTER</p>
              <h2>Investigations</h2>
            </div>
            <span>{visibleCases.length}</span>
          </div>

          <div className="case-filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cases…"
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as "All" | CaseStatus)
              }
            >
              <option>All</option>
              <option>Active</option>
              <option>Review</option>
              <option>Closed</option>
            </select>
          </div>

          <div className="case-list">
            {visibleCases.map((item) => (
              <button
                className={`case-list-item ${
                  selectedCase.id === item.id ? "selected" : ""
                }`}
                key={item.id}
                onClick={() => setSelectedCaseId(item.id)}
              >
                <div>
                  <small>{item.id}</small>
                  <strong>{item.title}</strong>
                </div>

                <span className={`case-status ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </button>
            ))}
          </div>
        </aside>

        <section className="case-detail-panel">
          <div className="case-detail-header">
            <div>
              <div className="case-id-row">
                <p className="eyebrow">{selectedCase.id}</p>
                <button
                  onClick={() =>
                    navigator.clipboard
                      ?.writeText(selectedCase.id)
                      .then(() => setNotice("Case ID copied."))
                  }
                >
                  Copy ID
                </button>
              </div>

              <h2>{selectedCase.title}</h2>
              <p>{selectedCase.description}</p>
            </div>

            <div className="case-badges">
              <span
                className={`case-status ${selectedCase.status.toLowerCase()}`}
              >
                {selectedCase.status}
              </span>

              <span
                className={`priority ${selectedCase.priority.toLowerCase()}`}
              >
                {selectedCase.priority} priority
              </span>
            </div>
          </div>

          <div className="case-meta">
            <div>
              <span>CASE LEAD</span>
              <strong>{selectedCase.lead}</strong>
            </div>

            <div>
              <span>CREATED</span>
              <strong>{formatDate(selectedCase.createdAt)}</strong>
            </div>

            <div>
              <span>LAST UPDATED</span>
              <strong>{formatDate(selectedCase.updatedAt)}</strong>
            </div>
          </div>

          <div className="integrity-summary">
            <div>
              <span>Total evidence</span>
              <strong>{linkedEvidence.length}</strong>
            </div>

            <div className="summary-green">
              <span>Verified</span>
              <strong>{verifiedCount}</strong>
            </div>

            <div className="summary-amber">
              <span>Pending</span>
              <strong>{pendingCount}</strong>
            </div>

            <div className="summary-red">
              <span>Flagged</span>
              <strong>{flaggedCount}</strong>
            </div>
          </div>

          <div className="link-evidence-card">
            <div>
              <p className="eyebrow">CASE ASSOCIATION</p>
              <h3>Link evidence to this case</h3>
              <p>
                Associate registry records with the investigation to create a
                complete evidence pack.
              </p>
            </div>

            <div className="link-controls">
              <select
                value={selectedEvidenceId}
                onChange={(event) =>
                  setSelectedEvidenceId(event.target.value)
                }
              >
                <option value="">Select evidence…</option>
                {availableEvidence.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.id} · {item.name}
                  </option>
                ))}
              </select>

              <button
                className="button button-primary small-button"
                onClick={linkEvidence}
                disabled={!availableEvidence.length}
              >
                Link record
              </button>
            </div>
          </div>

          <div className="case-evidence-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">LINKED RECORDS</p>
                <h3>Evidence in this case</h3>
              </div>
              <span>{linkedEvidence.length} records</span>
            </div>

            {linkedEvidence.length === 0 ? (
              <div className="case-empty">
                <strong>No evidence linked yet.</strong>
                <p>
                  Use the association control above to attach a registry
                  record.
                </p>
              </div>
            ) : (
              <div className="case-evidence-list">
                {linkedEvidence.map((item) => (
                  <article className="case-evidence-row" key={item.id}>
                    <div className="case-evidence-icon">◈</div>

                    <div className="case-evidence-main">
                      <strong>{item.name}</strong>
                      <small>
                        {item.id} · {item.type} · {item.owner}
                      </small>
                      <code>{shortHash(item.hash)}</code>
                    </div>

                    <div className="case-evidence-right">
                      <span className={`status ${item.status.toLowerCase()}`}>
                        <span />
                        {item.status}
                      </span>

                      <button
                        className="unlink-button"
                        onClick={() => unlinkEvidence(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="presentation-note">
            <span className="note-icon">✦</span>
            <div>
              <strong>Presentation insight</strong>
              <p>
                {flaggedCount > 0
                  ? `${flaggedCount} flagged record blocks a clean case closure.`
                  : "No integrity risk currently blocks case review."}
              </p>
            </div>
          </div>
        </section>
      </section>

      <footer className="case-footer">
        <span>● {notice}</span>
        <span>EviChain prototype · Case intelligence module</span>
      </footer>
      </main>
    </>
  );
}