// Shared BFL client — Node 22 native fetch, no deps.
// Pattern: submit POST -> polling_url -> poll to terminal status -> download ALL result.samples + draft_caches
// Docs: https://docs.bfl.ai (authoritative; skill flux-3-generate mirrors it)
import { writeFileSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dir = dirname(fileURLToPath(import.meta.url));
export const OUTPUTS = join(__dir, "..", "..", "..", "outputs");
if (!existsSync(OUTPUTS)) mkdirSync(OUTPUTS, { recursive: true });

export function apiKey() {
  if (!process.env.BFL_API_KEY) {
    for (const p of [join(__dir, "..", ".env"), join(__dir, "..", "..", ".env"), join(__dir, "..", "..", "..", ".env")]) {
      try {
        if (existsSync(p)) {
          const m = readFileSync(p, "utf8").match(/^BFL_API_KEY=(.+)$/m);
          if (m) {
            process.env.BFL_API_KEY = m[1].trim().replace(/^["']|["']$/g, "");
            break;
          }
        }
      } catch {}
    }
  }
  const k = process.env.BFL_API_KEY;
  if (!k || k.includes("your_api")) throw new Error("Set BFL_API_KEY env var (see scripts/.env.example)");
  return k;
}

const DONE = new Set(["Ready", "Request Moderated", "Content Moderated", "Error", "Task not found"]);
// Poll: KEEP on Pending/Reasoning/Generating, STOP on DONE set above (per flux-3-generate).

export async function submit(path, payload) {
  const key = apiKey();
  const res = await fetch(`https://api.bfl.ai${path}`, {
    method: "POST",
    headers: { "x-key": key, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`${path} submit ${res.status}: ${await res.text()}`);
  const j = await res.json();
  console.log(`submit ok id=${j.id} cost=${j.cost ?? "?"} polling=${j.polling_url}`);
  return j;
}

export async function pollToDone(polling_url, label = "task", intervalMs = 6000) {
  // Robust polling: regional hosts (api.us10.bfl.ai) can time out once — retry, don't abort task.
  // Submit already succeeded, task keeps running server-side. Just keep polling.
  const key = apiKey();
  let result = {};
  let consecutiveNetErr = 0;
  while (true) {
    await new Promise((r) => setTimeout(r, intervalMs));
    let r;
    try {
      r = await fetch(polling_url, {
        headers: { "x-key": key, accept: "application/json" },
        signal: AbortSignal.timeout(30000),
      });
    } catch (e) {
      consecutiveNetErr++;
      const wait = Math.min(15000, 2000 * consecutiveNetErr);
      console.log(`  ${label}: network error (${e.cause?.code ?? e.name}), retry in ${wait}ms (${consecutiveNetErr}x) — task still running`);
      await new Promise((rr) => setTimeout(rr, wait));
      if (consecutiveNetErr > 20) throw new Error(`${label} polling network failed 20x: ${e.message}. Resume with: node 00-poll-resume.js ${polling_url}`);
      continue;
    }
    if (r.status === 429) {
      console.log(`  ${label}: 429 rate-limit, waiting 10s`);
      await new Promise((rr) => setTimeout(rr, 10000));
      continue;
    }
    try {
      result = await r.json();
    } catch {
      console.log(`  ${label}: bad JSON (http ${r.status}), retrying`);
      continue;
    }
    consecutiveNetErr = 0;
    console.log(`  ${label}: ${result.status}`);
    if (DONE.has(result.status)) break;
  }
  if (result.status !== "Ready")
    throw new Error(`${label} ended as ${result.status}: ${JSON.stringify(result).slice(0, 500)}`);
  return result;
}

export function expiryOf(url) {
  // Signed URLs carry authoritative expiry in `se=` query param — read it, don't assume.
  try {
    return new URL(url).searchParams.get("se") ?? "?";
  } catch {
    return "?";
  }
}

/** Collect every paid artifact: result.samples[] + result.draft_caches[] with singular fallbacks. */
export function collectArtifacts(result) {
  const samples = result?.samples ?? (result?.sample ? [result.sample] : []);
  const draftCaches = result?.draft_caches ?? (result?.draft_cache ? [result.draft_cache] : []);
  return { samples, draftCaches };
}

/** Download ALL samples + draft caches before expiry. First sample -> outPath, extras get -s2/-s3 suffix. */
export async function downloadAll(result, outPath, tries = 15) {
  const { samples, draftCaches } = collectArtifacts(result);
  if (!samples.length) throw new Error("no result.samples to download");
  const saved = [];
  for (let i = 0; i < samples.length; i++) {
    const target = i === 0 ? outPath : outPath.replace(/(\.[a-z0-9]+)?$/i, `-s${i + 1}$1`);
    console.log(`artifact ${i + 1}/${samples.length} expires se=${expiryOf(samples[i])}`);
    saved.push(await downloadSample(samples[i], target, tries));
  }
  for (let i = 0; i < draftCaches.length; i++) {
    const binPath = outPath.replace(/(\.[a-z0-9]+)?$/i, i === 0 ? "-draft-cache.bin" : `-draft-cache-${i + 1}.bin`);
    console.log(`draft_cache ${i + 1}/${draftCaches.length} expires se=${expiryOf(draftCaches[i])}`);
    if (/^https?:\/\//i.test(draftCaches[i])) {
      try {
        saved.push(await downloadSample(draftCaches[i], binPath, tries));
      } catch (e) {
        // bin download failed but URL may still work for draft_enhance within window — save URL as fallback
        writeFileSync(binPath + ".url.txt", draftCaches[i]);
        console.log(`saved draft_cache URL fallback ${binPath}.url.txt`);
      }
    } else {
      // inline base64 bundle — save directly
      writeFileSync(binPath + ".b64.txt", draftCaches[i]);
      saved.push(binPath + ".b64.txt");
    }
  }
  return saved;
}

export async function downloadSample(sampleUrl, outPath, tries = 15) {
  // NOTE: image URLs expire ~10min, video ~1-2h, se= param is authoritative — download immediately, don't hotlink
  // delivery.*.bfl.ai often gets blocked by corp DNS/firewall -> retry + print manual fallback
  console.log(`sample (se=${expiryOf(sampleUrl)}): ${sampleUrl}`);
  let lastErr;
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(sampleUrl, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw new Error(`http ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      writeFileSync(outPath, buf);
      console.log(`saved ${outPath} (${(buf.length / 1e6).toFixed(2)} MB)`);
      return outPath;
    } catch (e) {
      lastErr = e;
      const code = e.cause?.code ?? e.code ?? e.name;
      const wait = Math.min(15000, 2000 * i);
      console.log(`  download try ${i}/${tries} failed (${code}), retry in ${wait}ms`);
      await new Promise((rr) => setTimeout(rr, wait));
    }
  }
  console.error(`\nDOWNLOAD FAILED after ${tries}x: ${lastErr?.message}`);
  console.error(`Your generation is Ready — URL expires in ~10min (images). Download manually NOW:`);
  console.error(sampleUrl);
  console.error(`Browser: paste URL into Chrome/Edge, right-click Save As -> ${outPath}`);
  console.error(`PowerShell: Invoke-WebRequest -Uri "<url>" -OutFile "${outPath}"`);
  throw lastErr;
}

export function out(name) {
  return join(OUTPUTS, name);
}
