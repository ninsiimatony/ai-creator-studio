// Read-only safety check (8 Dec 2026): prints the title of every Wikimedia clip the robot used and flags unsafe-sounding ones.
const ids = process.env.IDS.split("|").filter(Boolean);
const BAD = /sex|nud|naked|genital|penis|vagin|breast|circumcis|surgery|surgical|operation|medical|anatom|birth|childbirth|pregnan|disease|wound|injur|blood|autopsy|corpse|dead body|porn|erotic|masturb|urolog|gynec|foreskin|endoscop|patient|hospital|condom|std\b|hiv/i;
let flagged = 0;
for (let i = 0; i < ids.length; i += 40) {
  const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=categories&cllimit=max&pageids=${ids.slice(i, i + 40).join("|")}`, { headers: { "user-agent": "TonyAI-safety-check/1.0" } });
  const pages = Object.values((await r.json()).query?.pages ?? {});
  for (const p of pages) {
    const cats = (p.categories ?? []).map((c) => c.title).join("; ");
    const hit = BAD.test(p.title + " " + cats);
    if (hit) flagged++;
    console.log(`${hit ? "UNSAFE?" : "ok     "} ${p.pageid} ${p.title}${hit ? "  [" + cats.slice(0, 200) + "]" : ""}`);
  }
}
console.log(`\nFLAGGED: ${flagged} of ${ids.length}`);
