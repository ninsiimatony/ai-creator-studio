// Uploads ONE ready-made video file (made by Tony) to a chosen channel. Added 15 Dec 2026.
// Env: STUDIO_URL, AUTOMATION_SECRET, CHANNEL (1-4), FILE, TITLE, DESCRIPTION, TAGS (comma list), PUBLISH_AT (optional ISO time, UTC)
// Never deletes anything. If PUBLISH_AT is set the video stays private until that time, then YouTube publishes it.
import { stat, open } from "node:fs/promises";
const STUDIO = (process.env.STUDIO_URL ?? "").replace(/\/$/, "");
const SECRET = process.env.AUTOMATION_SECRET ?? "";
const CHANNEL = Number(process.env.CHANNEL || 1);
const FILE = process.env.FILE ?? "";
const TITLE = (process.env.TITLE ?? "").slice(0, 100);
const DESC = (process.env.DESCRIPTION ?? "").replace(/\\n/g, "\n").slice(0, 4900);
const TAGS = (process.env.TAGS ?? "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 15);
const PUBLISH_AT = process.env.PUBLISH_AT ?? "";
if (!STUDIO || !SECRET || !FILE || !TITLE) throw new Error("Missing STUDIO_URL, AUTOMATION_SECRET, FILE or TITLE.");
const t = await fetch(`${STUDIO}/api/automation/youtube-token`, {
  method: "POST",
  headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json", "x-channel": String(CHANNEL) },
  body: JSON.stringify({ channel: CHANNEL }),
});
if (!t.ok) throw new Error(`token ${t.status}: ${(await t.text()).slice(0, 200)}`);
const { accessToken } = await t.json();
const size = (await stat(FILE)).size;
const status = PUBLISH_AT
  ? { privacyStatus: "private", publishAt: new Date(PUBLISH_AT).toISOString(), selfDeclaredMadeForKids: false, containsSyntheticMedia: true }
  : { privacyStatus: "public", selfDeclaredMadeForKids: false, containsSyntheticMedia: true };
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
  method: "POST",
  headers: {
    authorization: `Bearer ${accessToken}`,
    "content-type": "application/json; charset=UTF-8",
    "x-upload-content-length": String(size),
    "x-upload-content-type": "video/mp4",
  },
  body: JSON.stringify({ snippet: { title: TITLE, description: DESC, tags: TAGS, categoryId: "22" }, status }),
});
if (!init.ok) throw new Error(`YouTube refused the upload (${init.status}): ${(await init.text()).slice(0, 300)}`);
const url = init.headers.get("location");
if (!url) throw new Error("YouTube gave no upload address.");
const buf = Buffer.alloc(size);
const fh = await open(FILE, "r");
await fh.read(buf, 0, size, 0);
await fh.close();
let res;
for (let a = 0; a < 5; a++) {
  res = await fetch(url, { method: "PUT", headers: { "content-length": String(size), "content-type": "video/mp4" }, body: buf });
  if (res.ok) break;
  if (res.status < 500) throw new Error(`upload error ${res.status}: ${(await res.text()).slice(0, 300)}`);
  await new Promise((r) => setTimeout(r, 3000 * (a + 1)));
}
if (!res.ok) throw new Error(`upload failed ${res.status}`);
const j = await res.json();
console.log(`UPLOADED video id: ${j.id} (${PUBLISH_AT ? "scheduled " + PUBLISH_AT : "public now"}) -> https://youtu.be/${j.id}`);
