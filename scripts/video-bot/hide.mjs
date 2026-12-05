// Sets YouTube videos to PRIVATE (never deletes). Used when Tony asks to hide a bad video.
// Env: STUDIO_URL, AUTOMATION_SECRET, CHANNEL (1-4), IDS (comma-separated video IDs). Added 5 Dec 2026.
const STUDIO = (process.env.STUDIO_URL ?? "").replace(/\/$/, "");
const SECRET = process.env.AUTOMATION_SECRET ?? "";
const CHANNEL = Number(process.env.CHANNEL || 1);
const IDS = (process.env.IDS ?? "").split(",").map((x) => x.trim()).filter((x) => /^[A-Za-z0-9_-]{11}$/.test(x));
if (!STUDIO || !SECRET || !IDS.length) throw new Error("Missing STUDIO_URL, AUTOMATION_SECRET or valid IDS.");
const t = await fetch(`${STUDIO}/api/automation/youtube-token`, {
  method: "POST",
  headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json", "x-channel": String(CHANNEL) },
  body: JSON.stringify({ channel: CHANNEL }),
});
if (!t.ok) throw new Error(`token ${t.status}: ${(await t.text()).slice(0, 200)}`);
const { accessToken } = await t.json();
const H = { authorization: `Bearer ${accessToken}`, "content-type": "application/json" };
let bad = 0;
for (const id of IDS) {
  const g = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=status&id=${id}`, { headers: H });
  const st = (await g.json()).items?.[0]?.status;
  if (!st) { console.log(`${id}: not found on this channel`); bad++; continue; }
  const r = await fetch("https://www.googleapis.com/youtube/v3/videos?part=status", {
    method: "PUT",
    headers: H,
    body: JSON.stringify({ id, status: { privacyStatus: "private", selfDeclaredMadeForKids: st.selfDeclaredMadeForKids ?? false, embeddable: st.embeddable ?? true, publicStatsViewable: st.publicStatsViewable ?? true, license: st.license ?? "youtube" } }),
  });
  console.log(`${id}: ${r.ok ? "now PRIVATE" : `failed ${r.status} ${(await r.text()).slice(0, 200)}`}`);
  if (!r.ok) bad++;
}
if (bad) process.exitCode = 1;
