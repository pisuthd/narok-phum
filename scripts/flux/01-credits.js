// 01 — $0 check. GET /v1/credits
// Run: node 01-credits.js
import { apiKey } from "./lib/bfl.js";
const key = apiKey();
const r = await fetch("https://api.bfl.ai/v1/credits", { headers: { "x-key": key } });
console.log(`status=${r.status}`);
console.log(await r.text());
