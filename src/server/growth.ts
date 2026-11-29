// Weekly growth report from REAL YouTube Analytics numbers, with short coaching tips. Sent to Telegram.
import { askAi } from "./autoscript";
import { sendTelegram } from "./bot";
import type { WorkerEnv } from "./db";
import { getAccessToken } from "./google";
import { channel2Connected, channelConnected, getAccessToken2 } from "./google2";
import { setNote } from "./topicgen";

const day = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

type Table = { columnHeaders?: { name: string }[]; rows?: (string | number)[][] };

async function report(token: string, params: Record<string, string>): Promise<Table> {
  const url = new URL("https://youtubeanalytics.googleapis.com/v2/reports");
  url.searchParams.set("ids", "channel==MINE");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`YouTube Analytics said ${res.status}`);
  return (await res.json()) as Table;
}

async function totals(token: string, start: Date, end: Date) {
  const t = await report(token, {
    startDate: day(start),
    endDate: day(end),
    metrics: "views,estimatedMinutesWatched,averageViewDuration,subscribersGained,likes,comments",
  });
  const r = (t.rows?.[0] ?? [0, 0, 0, 0, 0, 0]).map(Number);
  return { views: r[0] ?? 0, minutes: r[1] ?? 0, avgSeconds: r[2] ?? 0, subs: r[3] ?? 0, likes: r[4] ?? 0, comments: r[5] ?? 0 };
}

const change = (now: number, before: number) =>
  before === 0 ? (now === 0 ? "same" : "new") : `${now >= before ? "+" : ""}${Math.round(((now - before) / before) * 100)}%`;


// Stage 1A (29 Nov 2026): progress toward the YouTube Partner Program (1,000 subscribers + 4,000 watch hours in 365 days).
async function progressLine(label: string, token: string, end: Date): Promise<string> {
  try {
    const t = await totals(token, addDays(end, -364), end);
    let subs = -1;
    const r = await fetch("https://www.googleapis.com/youtube/v3/channels?part=statistics&mine=true", { headers: { authorization: `Bearer ${token}` } });
    if (r.ok) subs = Number(((await r.json()) as { items?: { statistics?: { subscriberCount?: string } }[] }).items?.[0]?.statistics?.subscriberCount ?? -1);
    const hours = Math.round(t.minutes / 60);
    const subTxt = subs >= 0 ? `${subs}/1000 subs (${Math.min(100, Math.round((subs / 1000) * 100))}%)` : "subs unknown";
    return `${label}: ${subTxt}, ${hours}/4000 watch hours (${Math.min(100, Math.round((hours / 4000) * 100))}%)`;
  } catch {
    return `${label}: could not read`;
  }
}

export async function runWeeklyReport(env: WorkerEnv, force = false): Promise<string> {
  const db = env.DB;
  if (!db || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return "not configured";
  await db.prepare("CREATE TABLE IF NOT EXISTS weekly_reports (week TEXT PRIMARY KEY, sent_at TEXT)").run();
  const now = new Date();
  const week = day(addDays(now, -((now.getUTCDay() + 6) % 7))); // Monday of this week
  if (!force) {
    if (now.getUTCDay() !== 0 || now.getUTCHours() < 5) return "not report time";
    if (await db.prepare("SELECT week FROM weekly_reports WHERE week=?").bind(week).first()) return "already sent";
  }
  const send = (t: string) => sendTelegram(env.TELEGRAM_BOT_TOKEN!, env.TELEGRAM_CHAT_ID!, t);
  try {
    const owner = await db.prepare("SELECT id FROM users ORDER BY created_at LIMIT 1").first<{ id: string }>();
    if (!owner) return "no account";
    const { accessToken } = await getAccessToken(db, env, owner.id, fetch);
    const end = addDays(now, -1);
    const start = addDays(end, -6);
    const cur = await totals(accessToken, start, end);
    const prev = await totals(accessToken, addDays(start, -7), addDays(start, -1));
    const top = await report(accessToken, {
      startDate: day(start),
      endDate: day(end),
      dimensions: "video",
      metrics: "views,averageViewPercentage,subscribersGained",
      sort: "-views",
      maxResults: "5",
    });
    const ids = (top.rows ?? []).map((r) => String(r[0]));
    const titles: Record<string, string> = {};
    if (ids.length) {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${ids.join(",")}`,
        { headers: { authorization: `Bearer ${accessToken}` } },
      );
      if (res.ok) {
        const j = (await res.json()) as { items?: { id: string; snippet: { title: string } }[] };
        for (const it of j.items ?? []) titles[it.id] = it.snippet.title;
      }
    }
    const topLines = (top.rows ?? []).map(
      (r, i) => `${i + 1}. ${(titles[String(r[0])] ?? "video").slice(0, 60)} - ${r[1]} views, watched ${Math.round(Number(r[2]))}%, +${r[3]} subs`,
    );
    const facts =
      `Last 7 days (${day(start)} to ${day(end)}): ${cur.views} views (${change(cur.views, prev.views)} vs week before), ` +
      `${Math.round(cur.minutes)} watch minutes (${change(cur.minutes, prev.minutes)}), average view ${Math.round(cur.avgSeconds)} seconds, ` +
      `${cur.subs} new subscribers (${change(cur.subs, prev.subs)}), ${cur.likes} likes, ${cur.comments} comments.\nTop videos:\n${topLines.join("\n") || "none yet"}`;
    let tips = "";
    try {
      tips = await askAi(
        env.AI!,
        [
          {
            role: "system",
            content:
              "You are a YouTube growth coach for a faceless emotional-story channel. Use ONLY the numbers given; never invent numbers. " +
              "Give exactly 3 short tips (one line each, simple words, start with '- ') based on what the numbers show " +
              "(for example which video worked best and why to copy it, or low watch percentage meaning a stronger first 30 seconds is needed). " +
              "If views are very small, say honestly that the channel is still new and what to keep doing.",
          },
          { role: "user", content: facts },
        ],
        220,
      );
    } catch {
      tips = "";
    }
    let themeLine = "";
    if ((top.rows ?? []).length && cur.views > 0) {
      try {
        const th = await askAi(
          env.AI!,
          [
            {
              role: "system",
              content:
                "Below are the best videos of an emotional-story channel with their views. In ONE line of at most 25 words, name the story themes " +
                "that did best (example: cheating husband, secret child, family betrayal). Reply with only that line.",
            },
            { role: "user", content: topLines.join("\n") },
          ],
          80,
        );
        const line = (th.split("\n")[0] ?? "").slice(0, 220);
        await setNote(db, "winning_themes", line);
        themeLine = `\n\n🎯 Best themes (next stories will lean toward these): ${line}`;
      } catch {
        /* skip */
      }
    }
    // Simple decision rule: many uploads but very few views per video -> suggest fewer, better videos.
    let paceLine = "";
    try {
      const up = (await db.prepare("SELECT COUNT(*) AS n FROM video_slots WHERE slot < 3 AND status = 'done' AND day >= ?").bind(day(start)).first<{ n: number }>())?.n ?? 0;
      if (up >= 5) {
        const per = Math.round(cur.views / up);
        paceLine =
          per < 20
            ? `\n\n🧭 Pace check: ${up} videos made this week, about ${per} views per video. That is low. The main channel already makes 2 videos a day, so the next step is to make each one better. Reply here if you want me to lower it further.`
            : `\n\n🧭 Pace check: ${up} videos this week, about ${per} views per video. Keep going.`;
      }
    } catch {
      /* optional */
    }
    // Second channel (Little Hope Tales): same numbers, shorter.
    let ch2Line = "";
    try {
      if (await channel2Connected(db)) {
        const t2 = (await getAccessToken2(db, env as any, fetch)).accessToken;
        const c2 = await totals(t2, start, end);
        const top2 = await report(t2, { startDate: day(start), endDate: day(end), dimensions: "video", metrics: "views,averageViewPercentage", sort: "-views", maxResults: "3" });
        ch2Line = `\n\n👻 Little Hope Tales (last 7 days): ${c2.views} views, ${Math.round(c2.minutes)} watch minutes, ${c2.subs} new subscribers.` +
          ((top2.rows ?? []).length ? `\nBest videos watched: ${(top2.rows ?? []).map((r) => `${r[1]} views (${Math.round(Number(r[2]))}% watched)`).join(", ")}` : "");
      }
    } catch (e) {
      ch2Line = `\n\n👻 Little Hope Tales numbers could not be read (${String(e instanceof Error ? e.message : e).slice(0, 80)}).`;
    }
    // Third channel (Wild Wonders World): same numbers, plus a "what worked" line that the topic writer reads next time.
    let ch3Line = "";
    try {
      if (await channelConnected(db, 3)) {
        const t3 = (await getAccessToken2(db, env as any, fetch, 3)).accessToken;
        const c3 = await totals(t3, start, end);
        const top3 = await report(t3, { startDate: day(start), endDate: day(end), dimensions: "video", metrics: "views,averageViewPercentage", sort: "-views", maxResults: "5" });
        const rows3 = top3.rows ?? [];
        const ids3 = rows3.map((r) => String(r[0])).join(",");
        const titles3: Record<string, string> = {};
        if (ids3) {
          const vr = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(ids3)}`, { headers: { authorization: `Bearer ${t3}` } });
          if (vr.ok) for (const it of ((await vr.json()) as { items?: { id: string; snippet?: { title?: string } }[] }).items ?? []) titles3[it.id] = it.snippet?.title ?? "";
        }
        const lines3 = rows3.map((r) => `${titles3[String(r[0])] || "video"}: ${r[1]} views, ${Math.round(Number(r[2]))}% watched`);
        ch3Line = `\n\n🌍 Wild Wonders World (last 7 days): ${c3.views} views, ${Math.round(c3.minutes)} watch minutes, ${c3.subs} new subscribers.` + (lines3.length ? `\nBest videos:\n${lines3.slice(0, 3).join("\n")}` : "");
        if (lines3.length && c3.views > 0) {
          const th = await askAi(
            env.AI!,
            [
              { role: "system", content: "Below are the best videos of a nature, space and old-world documentary channel with their numbers. In ONE line of at most 25 words, name the kinds of topics that did best (example: ocean giants, space missions, ancient ruins). Reply with only that line." },
              { role: "user", content: lines3.join("\n") },
            ],
            80,
          );
          const line = (th.split("\n")[0] ?? "").slice(0, 220);
          if (line) {
            await setNote(db, "winning_themes_3", line);
            ch3Line += `\n🎯 Best topics (next episodes will lean toward these): ${line}`;
          }
        }
      }
    } catch (e) {
      ch3Line = `\n\n🌍 Wild Wonders World numbers could not be read (${String(e instanceof Error ? e.message : e).slice(0, 80)}).`;
    }
    let progress = "";
    try {
      const lines = [await progressLine("Tony Ninsiima", accessToken, end)];
      for (const [slot, name] of [[2, "Little Hope Tales"], [3, "Wild Wonders World"], [4, "Night Tales Uganda"]] as const) {
        try {
          if (await channelConnected(db, slot)) lines.push(await progressLine(name, (await getAccessToken2(db, env as any, fetch, slot)).accessToken, end));
        } catch {
          lines.push(`${name}: could not read`);
        }
      }
      progress = `\n\n🏁 Progress to getting paid (1,000 subs + 4,000 watch hours, last 365 days)\n${lines.join("\n")}`;
    } catch {
      /* optional */
    }
    await send(`📈 Weekly report (Tony Ninsiima)\n\n${facts}\n\n${tips ? `💡 Tips\n${tips}` : ""}${themeLine}${paceLine}${ch2Line}${ch3Line}${progress}`.slice(0, 3900));
    if (!force) await db.prepare("INSERT OR IGNORE INTO weekly_reports (week, sent_at) VALUES (?, ?)").bind(week, now.toISOString()).run();
    return "sent";
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (!force) await db.prepare("INSERT OR IGNORE INTO weekly_reports (week, sent_at) VALUES (?, ?)").bind(week, now.toISOString()).run();
    await send(`📈 Weekly report could not be made: ${msg.slice(0, 200)}\nIf it says access expired, reconnect YouTube at /channel.`).catch(() => {});
    return "failed";
  }
}
