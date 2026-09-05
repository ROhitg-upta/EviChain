import { CASES_KEY, STORAGE_KEY } from "@/lib/constants";
import type { CaseRecord, Evidence, RegistryState } from "@/types/evidence";

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;

  const saved = window.localStorage.getItem(key);

  if (!saved) return null;

  try {
    return JSON.parse(saved) as T;
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

export function readRegistry(): Partial<RegistryState> | null {
  return readJson<Partial<RegistryState>>(STORAGE_KEY);
}

export function readEvidence(): Evidence[] {
  return readRegistry()?.evidence ?? [];
}

export function writeRegistry(state: RegistryState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function readCases(): CaseRecord[] | null {
  return readJson<CaseRecord[]>(CASES_KEY);
}

export function writeCases(cases: CaseRecord[]) {
  window.localStorage.setItem(CASES_KEY, JSON.stringify(cases));
}
