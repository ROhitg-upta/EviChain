"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";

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

type StoredState = {
  evidence?: Evidence[];
  audit?: AuditEvent[];
};

const STORAGE_KEY = "evichain-prototype-v1";

type LookupResult =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "match"; record: Evidence }
  | { state: "no-match"; calculatedHash: string }
  | { state: "no-registry" };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function shortHash(hash: string) {
  return `${hash.slice(0, 14)}…${hash.slice(-10)}`;
}

async function calculateSha256(file: File) {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default function PublicVerifyPage() {
  const [manualHash, setManualHash] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<LookupResult>({ state: "idle" });
  const [registrySize, setRegistrySize] = useState<number | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      setRegistrySize(0);
      return;
    }

    try {
      const parsed = JSON.parse(saved) as StoredState;
      setRegistrySize(parsed.evidence?.length ?? 0);
    } catch {
      setRegistrySize(0);
    }
  }

  , []);

  function loadRegistry(): Evidence[] {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    try {
      const parsed = JSON.parse(saved) as StoredState;
      return parsed.evidence ?? [];
    } catch {
      return [];
    }
  }

  function lookupHash(hash: string) {
    const registry = loadRegistry();

    if (registry.length === 0) {
      setResult({ state: "no-registry" });
      return;
    }

    const match = registry.find(
      (item) => item.hash.toLowerCase() === hash.toLowerCase(),
    );

    if (match) {
      setResult({ state: "match", record: match });
    } else {
      setResult({ state: "no-match", calculatedHash: hash });
    }
  }

  function handleManualCheck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!/^[a-fA-F0-9]{64}$/.test(manualHash.trim())) {
      setResult({ state: "no-match", calculatedHash: manualHash.trim() });
      return;
    }

    setResult({ state: "checking" });
    lookupHash(manualHash.trim());
  }

  function handleFilePicked(event: ChangeEvent<HTMLInputElement>) {
    setFile(event.target.files?.[0] ?? null);
  }

  async function handleFileCheck(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) return;

    setResult({ state: "checking" });
    const calculatedHash = await calculateSha256(file);
    lookupHash(calculatedHash);
  }

  return (
    <main className="public-shell">
      <header className="public-topbar">
  <div className="brand">
    <span className="brand-mark">E</span>
    <div>
      <strong>EviChain</strong>
      <small>Public verification portal</small>
    </div>
  </div>

  <nav className="case-nav">
    <a href="/">Dashboard</a>
    <a href="/case">Case intelligence</a>

    <span className="registry-count">
      {registrySize === null
        ? "Loading registry…"
        : `${registrySize} record${
            registrySize === 1 ? "" : "s"
          } in local registry`}
    </span>
  </nav>
</header>

      <section className="public-hero">
        <p className="eyebrow">INDEPENDENT VERIFICATION</p>
        <h1>Anyone can check evidence integrity here.</h1>
        <p className="public-copy">
          Paste a SHA-256 hash, or upload a file to calculate its fingerprint
          in your browser. Nothing is uploaded to a server — the check
          happens locally against the EviChain registry.
        </p>
      </section>

      <section className="public-panels">
        <form className="public-card" onSubmit={handleManualCheck}>
          <h2>Check a hash</h2>
          <p>Paste a 64-character SHA-256 fingerprint.</p>

          <input
            value={manualHash}
            onChange={(event) => setManualHash(event.target.value)}
            placeholder="e.g. 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
            maxLength={64}
          />

          <button className="button button-primary" type="submit">
            Check hash
          </button>
        </form>

        <form className="public-card" onSubmit={handleFileCheck}>
          <h2>Check a file</h2>
          <p>Upload the file to calculate and compare its fingerprint.</p>

          <input type="file" onChange={handleFilePicked} />

          <button
            className="button button-primary"
            type="submit"
            disabled={!file}
          >
            Calculate and check
          </button>
        </form>
      </section>

      <section className="public-result">
        {result.state === "idle" && (
          <p className="empty-state">
            Results will appear here after you submit a hash or file.
          </p>
        )}

        {result.state === "checking" && (
          <p className="empty-state">Checking against the registry…</p>
        )}

        {result.state === "no-registry" && (
          <div className="result-card result-warning">
            <strong>No registry found on this device.</strong>
            <p>
              This portal reads the local EviChain registry from the same
              browser. Open the main dashboard first to register evidence,
              then return here to verify it.
            </p>
          </div>
        )}

        {result.state === "no-match" && (
          <div className="result-card result-fail">
            <strong>No matching record found.</strong>
            <p>
              The fingerprint <code>{shortHash(result.calculatedHash)}</code>{" "}
              does not match any evidence in the registry. This file or hash
              may be unregistered, altered, or unrelated to any case on file.
            </p>
          </div>
        )}

        {result.state === "match" && (
          <div className="result-card result-success">
            <strong>Match found: {result.record.id}</strong>

            <div className="result-grid">
              <div>
                <span>Evidence name</span>
                <p>{result.record.name}</p>
              </div>
              <div>
                <span>Owner</span>
                <p>{result.record.owner}</p>
              </div>
              <div>
                <span>Status</span>
                <p>{result.record.status}</p>
              </div>
              <div>
                <span>Registered</span>
                <p>{formatDate(result.record.registeredAt)}</p>
              </div>
            </div>

            <div className="result-timeline">
              <span>Custody history</span>
              {result.record.custody.map((event) => (
                <div key={event.id}>
                  <strong>{event.action}</strong>
                  <small>
                    {event.actor} · {formatDate(event.timestamp)}
                  </small>
                  <p>{event.note}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <footer className="public-footer">
        <span>EviChain public verification · Runs entirely in your browser</span>
      </footer>
    </main>
  );
}