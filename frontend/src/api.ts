import { QueryClient, useQuery } from "@tanstack/react-query";
export const cache = new QueryClient({
  defaultOptions: {
    queries: { retry: false, refetchOnWindowFocus: false },
    mutations: { retry: false },
  },
});
import type { components } from "./contract";
type Schema = components["schemas"];
export type User = Required<Schema["User"]>;
export type Project = Required<Schema["Choice"]>;
export type Entry = Omit<Required<Schema["Entry"]>, "notes"> & {
  notes: string | null;
};
export type Group = Required<Schema["Group"]>;
export type Report = Omit<Required<Schema["Report"]>, "groups"> & {
  groups: Group[];
};
export function clearPrivateData() {
  cache.removeQueries({ predicate: (q) => q.queryKey[0] !== "/me" });
  cache.getMutationCache().clear();
}
export class ApiError extends Error {
  constructor(
    message: string,
    readonly fields: Record<string, string>,
  ) {
    super(message);
  }
}
export async function request<T>(
  path: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (method !== "GET") {
    const token = await fetch("/api/auth/csrf", {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!token.ok) throw Error("Unable to establish a session");
    headers["X-CSRF-TOKEN"] = (await token.json()).token;
  }
  if (data !== undefined) headers["Content-Type"] = "application/json";
  const r = await fetch("/api" + path, {
    method,
    headers,
    body: JSON.stringify(data),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) {
    if (r.status === 401 && path !== "/auth/login") {
      clearPrivateData();
      if (path === "/me") return null as T;
      cache.setQueryData(["/me"], null);
    }
    if (r.status === 403 && path !== "/me")
      void cache.invalidateQueries({ queryKey: ["/me"] });
    let msg = "Request failed (" + r.status + ")";
    const fields: Record<string, string> = Object.create(null);
    try {
      const e = await r.json();
      msg = e.detail || msg;
      if (e.fields && typeof e.fields === "object") {
        for (const [field, value] of Object.entries(e.fields)) {
          if (typeof value === "string") fields[field] = value;
        }
        msg +=
          " · " +
          Object.entries(fields)
            .map(([k, v]) => k + " " + v)
            .join(", ");
      }
    } catch {}
    throw new ApiError(msg, fields);
  }
  if (r.status === 204) return undefined as T;
  const result = await r.json();
  if (path === "/me") {
    const prior = cache.getQueryData<User | null>(["/me"]);
    if (prior && (prior.id !== result.id || prior.role !== result.role))
      clearPrivateData();
  }
  return result as T;
}
export function useData<T>(path: string, enabled = true) {
  return useQuery({
    queryKey: [path],
    queryFn: () => request<T>(path),
    enabled,
    refetchOnWindowFocus: path === "/me",
  });
}
export function duration(minutes: number) {
  return (
    Math.floor(minutes / 60) +
    "h " +
    String(minutes % 60).padStart(2, "0") +
    "m"
  );
}
