import { createFileRoute } from "@tanstack/react-router";
import { AppError } from "@/server/errors";
import { requireUserOrBot, hasBotBearer } from "@/server/context";
import { getAccessToken } from "@/server/google";
import { getAccessToken2 } from "@/server/google2";

const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

// Gives the GitHub video job a short-lived (about 1 hour) YouTube token so it can upload as PRIVATE.
export const Route = createFileRoute("/api/automation/youtube-token")({
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        if (!hasBotBearer(request)) return fail(403, "Not allowed.");
        try {
          const { db, env, user } = await requireUserOrBot(request);
          const body = (await request.json().catch(() => ({}))) as { channel?: number };
          const { accessToken } =
            body.channel === 2 || body.channel === 3 || body.channel === 4
              ? await getAccessToken2(db, env, fetch, body.channel)
              : await getAccessToken(db, env, user.id, fetch);
          // Safety (4 Dec 2026): channels 2-4 must never point at the same YouTube channel as the main channel or each other
          // (on 20 Nov Wild Wonders was connected to the Tony Ninsiima account by mistake and posted there for 2 weeks).
          if (body.channel === 2 || body.channel === 3 || body.channel === 4) {
            const rows = ((await db.prepare("SELECT slot, channel_id FROM extra_channels").all()) as { results?: { slot: number; channel_id: string }[] }).results ?? [];
            const mine = rows.find((r) => r.slot === body.channel)?.channel_id;
            const main = (await db.prepare("SELECT channel_id FROM youtube_accounts LIMIT 1").first<{ channel_id: string }>())?.channel_id;
            const clash = rows.some((r) => r.slot !== body.channel && r.channel_id === mine);
            if (mine && (mine === main || clash)) return fail(409, `Channel ${body.channel} is connected to the wrong YouTube channel (same as another one). Reconnect it with the right Google account.`);
          }
          return Response.json({ accessToken }, { headers: { "Cache-Control": "no-store" } });
        } catch (e) {
          if (e instanceof AppError) return fail(400, e.message);
          console.error("youtube token route failed", e);
          return fail(500, "Something went wrong.");
        }
      },
    },
  },
});
