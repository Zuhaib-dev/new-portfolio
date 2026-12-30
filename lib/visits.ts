// Snapshot returned by the legacy production endpoint on 2026-12-30.
// This estimate is fixed. Only newly recorded visits can increase the total.
export const legacyEstimate = 18558;

export function visitTotal(visits: number) {
  return { count: legacyEstimate + visits, legacyEstimate, recorded: visits };
}

// Send only a shared counter key. A read must never record a visit.
export async function visitCount(increment: boolean, key: string) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(key)) throw new Error("Invalid counter key");
  const url = "https://countapi.mileshilliard.com/api/v1/" + (increment ? "hit/" : "get/") + key;
  const res = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(4500),
  });
  const body = await res.json();
  if (!increment && res.status === 404 && body?.error === "Key not found") return 0;
  if (
    !res.ok ||
    body?.key !== key ||
    !["string", "number"].includes(typeof body.value) ||
    !/^\d+$/.test(String(body.value))
  )
    throw new Error("Counter unavailable");
  const count = Number(body.value);
  if (!Number.isSafeInteger(count + legacyEstimate)) throw new Error("Invalid visit total");
  return count;
}
