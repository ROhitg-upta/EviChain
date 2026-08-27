import { AUTH_KEY } from "@/lib/constants";

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeToSession(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function getSessionSnapshot() {
  return window.sessionStorage.getItem(AUTH_KEY);
}

export function getServerSessionSnapshot(): string | null {
  return null;
}

export function writeSession(value: string | null) {
  if (value === null) {
    window.sessionStorage.removeItem(AUTH_KEY);
  } else {
    window.sessionStorage.setItem(AUTH_KEY, value);
  }

  emit();
}
