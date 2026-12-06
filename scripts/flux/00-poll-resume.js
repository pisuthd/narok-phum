// 00 — resume polling an already-submitted task (no extra cost)
// Use when submit succeeded but polling hit network timeout.
// Run: node 00-poll-resume.js <polling_url|task_id> [outFilename]
// Example: node 00-poll-resume.js https://api.us10.bfl.ai/v1/get_result?id=6b0cc8b6-a8fc-4770-9ada-9c47af95bec0 02-t2i-768sq.png
import { pollToDone, downloadSample, out } from "./lib/bfl.js";

let arg = process.argv[2];
if (!arg) throw new Error("usage: node 00-poll-resume.js <polling_url|task_id> [outFile]");
let polling_url = arg.startsWith("http") ? arg : `https://api.bfl.ai/v1/get_result?id=${arg}`;
const outFile = process.argv[3] ?? "00-resumed.png";

console.log("resuming", polling_url);
const done = await pollToDone(polling_url, "resume", 5000);
await downloadSample(done.result.sample, out(outFile));
