const HEX_64 = /^[a-fA-F0-9]{64}$/;

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function currentTime() {
  return new Date().toISOString();
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function shortHash(hash: string, head = 14, tail = 10) {
  if (hash.length <= head + tail) return hash;
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`;
}

export function isSha256(value: string) {
  return HEX_64.test(value.trim());
}

export function fileType(fileName: string) {
  return fileName.split(".").pop()?.toUpperCase() || "FILE";
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export async function calculateSha256(
  file: File,
  onProgress?: (fraction: number) => void,
) {
  const buffer = await file.arrayBuffer();
  onProgress?.(0.5);
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  onProgress?.(1);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function downloadJson(fileName: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}
