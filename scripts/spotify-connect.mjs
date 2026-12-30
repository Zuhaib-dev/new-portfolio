import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { chmodSync, readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

function read(file) {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}
const id =
  process.env.SPOTIFY_CLIENT_ID ||
  parseEnv(read(".env.local")).SPOTIFY_CLIENT_ID ||
  parseEnv(read(".env")).SPOTIFY_CLIENT_ID;
if (!id) throw new Error("Set SPOTIFY_CLIENT_ID in .env before connecting.");

const origin = "http://127.0.0.1:8888";
const callback = origin + "/callback";
const scope = "user-read-currently-playing user-read-recently-played";
const state = randomBytes(32).toString("base64url");
const verifier = randomBytes(48).toString("base64url");
const params = new URLSearchParams({
  client_id: id,
  response_type: "code",
  redirect_uri: callback,
  scope,
  state,
  code_challenge_method: "S256",
  code_challenge: createHash("sha256").update(verifier).digest("base64url"),
});

function save(token) {
  const file = ".env.local";
  const original = read(file);
  const rest = original.replace(
    /^[ \t]*(?:export[ \t]+)?SPOTIFY_(?:CLIENT_ID|REFRESH_TOKEN)[ \t]*=.*(?:\n|$)/gm,
    "",
  );
  const updated =
    rest +
    (rest && !rest.endsWith("\n") ? "\n" : "") +
    "SPOTIFY_CLIENT_ID=" +
    JSON.stringify(id) +
    "\nSPOTIFY_REFRESH_TOKEN=" +
    JSON.stringify(token) +
    "\n";
  if (original) chmodSync(file, 0o600);
  writeFileSync(file, updated, { mode: 0o600 });
}

let pending = false;
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  function reply(status, text) {
    res.writeHead(status);
    res.end(text);
  }
  if (
    req.method !== "GET" ||
    req.headers.host !== "127.0.0.1:8888" ||
    !req.url?.startsWith("/") ||
    req.url.startsWith("//")
  )
    return reply(400, "Invalid request");
  const url = new URL(req.url, origin);
  if (url.pathname === "/") {
    res.writeHead(302, {
      Location: "https://accounts.spotify.com/authorize?" + params,
      "Set-Cookie":
        "spotify_state=" + state + "; HttpOnly; SameSite=Lax; Path=/callback; Max-Age=600",
    });
    return res.end();
  }
  if (url.pathname !== "/callback") return reply(404, "Not found");
  if (
    pending ||
    url.searchParams.get("state") !== state ||
    !req.headers.cookie?.split(/;\s*/).includes("spotify_state=" + state)
  )
    return reply(400, "Invalid session. Start again at " + origin + " in the same browser.");
  const code = url.searchParams.get("code");
  if (!code) return reply(400, "Authorization cancelled. To retry visit " + origin);
  pending = true;
  try {
    const response = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: id,
        grant_type: "authorization_code",
        code,
        redirect_uri: callback,
        code_verifier: verifier,
      }),
    });
    const data = await response.json();
    if (
      !response.ok ||
      typeof data.refresh_token !== "string" ||
      !data.refresh_token ||
      !scope.split(" ").every((item) => data.scope?.split(" ").includes(item))
    )
      throw new Error("Missing authorization");
    save(data.refresh_token);
    res.setHeader(
      "Set-Cookie",
      "spotify_state=; HttpOnly; SameSite=Lax; Path=/callback; Max-Age=0",
    );
    reply(
      200,
      "Spotify connected. Your portfolio can now read current and recent tracks. You can close this tab.",
    );
    console.log("Spotify connected. Saved read-only authorization to .env.local.");
    server.close();
  } catch {
    pending = false;
    reply(502, "Could not finish authorization. Check your connection and try again at " + origin);
  }
});
server.listen(8888, "127.0.0.1", () =>
  console.log("Open " + origin + " to connect Spotify. The helper stops in ten minutes."),
);
setTimeout(() => server.close(), 600000).unref();
