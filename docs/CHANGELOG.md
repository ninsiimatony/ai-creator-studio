# Changelog — Tony AI YouTube Studio

Older history is kept in git (`git log`). Every change below is a new commit; nothing old was deleted.


## 2026-12-03 — Night Tales photos
- Added 5 new Channel 4 photos (100-104): night guard at gate, girl with chalk ghost friend, passion fruit seller, cattle herder dawn, kite boy on rooftop. Library now 163. Nothing deleted.
- Added photo 105 (woman hanging washing, ghost child between sheets) made with ChatGPT. Library now 164.
## 2026-11-12 — Big upgrade, stage 1 (from the November 2026 research report)

Safety
- Main channel (Channel 1) now posts **1 long video a day** (slot 2, 22:17 UTC) instead of 2. YouTube gives no bonus for more uploads, and several AI stories a day matches the pattern YouTube removed in Jan 2026.
- The "AI-generated" label (`containsSyntheticMedia`) is now set for **any realistic channel** (1 and 3) when AI pictures are used. Cartoon Channel 2 does not need it.
- Video length now changes every day (Channel 1: 8–12 min, Channel 2: 10–15 min, Channel 3: 9–14 min), so videos don't all look cut from one template.

Quality
- New free voice **Kokoro** (Apache-2.0, runs on the runner's CPU, no card). It's first in the voice chain for channels listed in the repo variable `KOKORO_CHANNELS` (default `3`), then edge-tts, Google TTS (if a key exists), then the studio voice. It was tested at about 1.2× real time on 2 CPU cores, so it adds about 8 min per 10-min video. It starts on Channel 3 only to stay inside the private repo's 2,000 free GitHub minutes a month.
- Scripts: about halfway through, each video now ends a section with an open question or tease, to keep viewers for the second half.

Reliability
- All 3 Google apps were moved from "Testing" to "In production", and all 3 channels were reconnected (2026-11-12 03:17–03:30 UTC). Connections no longer expire after 7 days.
- New `/api/auth/google1/start` reconnects the main channel without disconnecting it first.
- Watchdog: the old "will disconnect after 7 days" warning was removed (no longer true). The reconnect link for Channel 1 now uses the new route.
- **Robot alarm:** if a video run on GitHub crashes or is cancelled, Tony gets a Telegram message with the run link.

Not done yet (planned, see the research report): Telegram approve/edit step, CLIP clip matching, native Shorts, auto-dubbing and translated titles, 3-thumbnail generator, backups to Google Drive, smarter analytics loop, weekly long deep-dive for Channel 3. Channel 2's name and positioning review (kids-safety) needs Tony's decision.

## 2026-11-12 — Big upgrade, stage 2

All new steps run after the video is already uploaded and published. If any step fails it only writes a log line, so a video is never lost because of them.
- **Translated titles and descriptions** in Spanish, Portuguese, Hindi, Indonesian, Arabic and French (free Workers AI `m2m100` model, new endpoint `/api/automation/translate`). Viewers in those countries see the video in their own language.
- **Series playlist** per channel, created automatically the first time: "Tony Ninsiima - Full Stories", "Little Hope Tales - Scary Stories", "Wild Wonders - Full Documentaries".
- **Full English subtitles** uploaded for every long video (`captions.insert`), timed from each scene's narration.
- **Shorts:** each Short gets its own vertical picture (custom Shorts thumbnails, Nov 2026) and a comment from the channel linking to the full video. The API can't pin comments.
- **Backup recipe:** title, script scenes, voice, sources, description and tags of every video are kept 90 days as a GitHub artifact (`recipe-<run id>`), so any video can be rebuilt.
- Code: new `scripts/video-bot/extras.mjs` (tested offline with a fake YouTube), `src/server/translate.ts`.

## 2026-11-12 — Channel 2 new format (inspired by scary-story compilation channels)

Tony asked for Channel 2 to work like big scary-story channels (e.g. Mr. Nightmare), but honest: our stories are fiction.
- **Format:** every video is now **3 separate, original, first-person scary stories on one everyday theme** (night shift, camping, home alone...), each scarier than the last. Titles look like "3 Scary Night Shift Stories". The words True, Real, Actual and Based On are never used, and the description says the stories are fiction.
- **Length and schedule:** 22–28 minutes, **3 videos a week** (Monday, Wednesday and Saturday at 23:17 UTC, so they go live early Tuesday, Thursday and Sunday in Oman). Before this it was 10–15 minutes every day.
- **Look:** the cartoon goblin is gone. Pictures and thumbnails are now **dark, real-looking night photos** (cabins, motels, roads, forests, no faces). The old cartoon picture library is no longer used. If the picture maker fails, the last picture is kept.
- **Safety:** for teens and adults, never "made for kids" (also removes the kids-cartoon risk the research flagged). The AI label is on, because the AI pictures look realistic.
- **Story ideas (DNA):** new themes, fears, narrators and twists for 3-story episodes. The 10 unused goblin topics were marked as archived (`used = 2`), not deleted.
- The old goblin code, prompts and picture library are kept in git history and in the repo (`scenes/`, `thumbs/ch2`).

## 2026-11-12 — Fix: Channel 3 on the "Make videos public" page
- The one-tap publish page (`/go-public`) only showed Channels 1 and 2. It now lists **Wild Wonders World** too: its private videos, the Make public button, and a reconnect link. Its API also accepts channel 3, and publishing keeps the video's AI label.

## 2026-11-12 — Fixes found by the Channel 2 test video
A private test video ("3 Scary Night Shift Stories", 18 min) proved the new format works: right title, 3 stories, playlist created, 2 Shorts and the recipe backup. It also found:
- **Free Workers AI allowance used up for the day** (it resets at 00:00 UTC): pictures, thumbnail, policy check and translations failed. Added a **pause switch** (`app_notes.pause_dispatch_until`). The catch-up starts no new videos until that time. It's set to 2026-11-13 00:10 UTC, so today's Channel 3 and Channel 1 videos are skipped cleanly instead of failing 3 times. The test video stayed private (not published) because the checks were not green.
- **Subtitles and Short link comments returned 403:** YouTube needs the `youtube.force-ssl` permission for them. It was added to the scopes, and all 3 channels were reconnected.
- Lesson: a 25-min Channel 2 video uses about 2.5× the AI of a 10-min video. Keep extra manual test runs away from posting days.

## 2026-11-12 — Save the free daily AI allowance
- Channel 2 makes a new picture every 6 scenes instead of every 4 (about 12 pictures instead of 18 in a 25-min video). Each picture slowly zooms, so it still moves.
- After Workers AI says the allowance is used up, the bot stops asking for more pictures in that run and reuses the last one (no more 3× retries per picture).
- Translated titles and descriptions now run on **Channel 3 only**, the most international channel.
- **Auto-pause:** if a video fails because the free AI allowance is used up, the bot calls the new `/api/automation/pause`. No new videos start until 00:10 UTC (04:10 Oman, just after the reset), and Tony gets one calm Telegram message instead of 3 failure alarms.
- Hashtags for Channel 2 no longer include the old #goblin and #animatedhorror.

## 2026-11-13 — Fix: silent stop while the Kokoro voice loads
- Channel 3's video (run 43492872858) wrote the script, then the bot quietly ended with "success" and no video. Cause: the Kokoro helper process was set to not keep the bot alive, so while the bot waited for the voice model to load, nothing kept it running and it exited with code 0.
- Fix: a keep-alive timer while waiting for Kokoro, plus a 4-minute limit. If Kokoro isn't ready the bot logs it and uses the next voice (edge-tts).
- Two more Kokoro bugs found by the re-run and fixed: (1) the voice file was saved without a format (name ends in .bin), so Kokoro always failed and the bot used the backup voice; now saved as WAV. (2) A crash at the very end when the helper closed (a null check), which stopped the video before upload.
- Auto-publish: the black-screen limit that holds a video back as private was raised from 8 to 30 seconds (a normal 11-min video had 10 s of black and stayed private, so it did not go public by itself).

## 2026-11-14 — Channel 4 "Night Tales Uganda" (phase 1: connection)
- New YouTube channel **Night Tales Uganda** (@NightTalesUganda, Luganda scary stories) created. It is slot 4 in `extra_channels` and shares the second channel's Google project (In production).
- New login link `/api/auth/google4/start`; the Google callback, YouTube token route, one-tap publish page (`/go-public`) and the watchdog now include channel 4.
- Still to do (phases 2 and 3): Luganda scripts (Sunbird Sunflower) and voice (Sunbird TTS), schedule and style, and a separate Cloudflare account for its AI.

## Channel 4 phase 3 — separate Cloudflare AI
- New src/server/aipick.ts: Channel 4 AI calls go to its own Cloudflare account (REST, CF_AI_TOKEN_4 + CF_ACCOUNT_ID_4); other channels unchanged.
- Video bot sends x-channel header; run.mjs accepts CHANNEL=4. deploy.yml sets the two Worker secrets.

## Channel 4 phase 2 — Luganda story + voice (test stage)
- run.mjs: CHANNEL=4 translates the English story into Luganda (Sunbird Sunflower), speaks it with Sunbird's Luganda voice (no English fallback), Luganda title/description/hashtags.
- Channel 4 stays PRIVATE until repo variable CH4_AUTO_PUBLISH=1. Not yet in the daily scheduler (catchup.ts) until Tony approves the test video.
- Telegram: "channel 4" / "luganda" / "night tales" starts a Channel 4 video.

## Channel 4 test #1 feedback fixes
- Pictures: the image maker was being given Luganda text (it cannot read it). Now it gets the English scene text, with a scary rural-Uganda look, and a new picture every 3 scenes (own Cloudflare allowance). Slow zoom kept.
- Sound: Luganda voice is normalised and boosted; music for Channel 4 dropped to 0.07 and uses the scary (ch2) tracks.
- Luganda: English source written in short plain sentences with a Ugandan setting; stricter Sunflower translation prompt, temperature 0.15, 2 scenes per request.

## Channel 4 test #2 findings (black screens) and photo library
- Bug: the Channel 4 picture prompt was longer than the picture maker's 600-character limit, so every AI picture failed and the video had 155 s of black screen. Fixed (prompt capped at 590 characters).
- New: scripts/video-bot/ch4-photos/use = 11 scary Uganda pictures from Tony (2240x1260), used with the slow zoom every other picture, and as the backup whenever the AI picture fails. spare/ = 2 unused (one has text in the image, one is a Western bedroom). assets/night-tales-uganda-logo.png = channel logo from Tony.
- Not done / by design: no automatic ChatGPT picture ordering (needs Tony's login, against ChatGPT's terms to automate). Tony can add new batches to ch4-photos/use.

## Channel 4 test #3 feedback (matching, music, length, thumbnail)
- Pictures now MATCH the story: each scene is tagged man/woman (kept from the scene before when a scene has no he/she). Tony's photos are used only when the scene fits (e.g. woman photos only in stories about a woman; ghost photos only when a ghost/spirit appears); otherwise the AI makes a picture for that exact scene (with the right gender). At most 2 photos in a row.
- Stories: research-based rules (mizimu ghosts, misambwa tree/rock spirits, Walumbe, night dancers; real places Ttanda, Mubende, Kibale, Jinja, Kampala), one named main character per story, gender kept.
- Title: short catchy Luganda title from Sunflower (not a word-for-word translation).
- Sound: scary tracks joined with crossfades + night wind + crickets, music ducks under the voice (sidechain compression).
- Length: Channel 4 videos 10-14 minutes (videoMinutes slot 5). Scheduler not yet switched on for Channel 4.
- Thumbnail: built from Tony's photos with the Luganda title (works once the channel is phone-verified; YouTube refuses custom thumbnails on unverified channels).

## 2026-11-14 — Channel 4 photo library v2 (Leonardo batch)
- Added 12 new horror photos made in Leonardo (single pictures, 16:9, Uganda night/fog): forest red eyes, lantern girl + ghost, giant monster, witch hut, old man + faceless figure, grave ghost, boy under bed, hanging tree, woman at window, man running, well ghost x2.
- Tagged each in `CH4_PHOTOS` (run.mjs) with man/woman rule + keywords. Library now 23 photos. Old photos untouched.
- Not yet tested in a full video run.

## 2026-11-14 — Channel 4 photo library v3 (Ideogram batch, brighter style)
- Added 8 bright, vivid moonlit photos from Ideogram (2560x1440 → 2240x1260): man chased by ghost on village road x4, grandfather telling scary story by the fire with ghost behind children x4.
- Tagged in `CH4_PHOTOS` (man-chased-bright, fireside-story-ghost). Library now 31 photos. Nothing removed.

## 2026-11-14 — Channel 4 photo library v4 (Gemini batch, bright + meaningful)
- Added 13 bright vivid photos from Gemini (1024x572 upscaled to 2240x1260): mother+daughter+ghost, boy in graveyard, woman on banana path, healer hut, boda rider with ghost passenger, girl at well, man with torch in forest, mother cooking with ghost child, student with candle, fisherman on lake, farmer with scarecrow ghost, ghost bride at lake, funeral by the fire.
- Tagged each in `CH4_PHOTOS` with man/woman rule + keywords. Library now 44 photos. Nothing removed.
- Gemini free limit reached (resets 11:12 AM Oman time); 7 more prompts queued for next time.

## 2026-11-14 — Channel 4 added to the automatic schedule
- New slot 5 in catchup.ts: Night Tales Uganda, 1 video a day, starts 18:30 Oman (14:30 UTC), 10-14 minutes, tone scary, channel 4.
- New topic list scripts/video-bot/topics4.json (44 original Uganda night stories: men, women, children, elders).
- Videos stay PRIVATE until Tony sets CH4_AUTO_PUBLISH=1 (he approves first). Watchdog label added.
- Tests: 133 passed.

## 2026-11-14 — Channel 4: 2 videos a day (6 AM and 12 PM Oman)
- Slots 5 and 6: start 05:30 and 11:30 Oman (01:30 and 07:30 UTC), ready about 06:00 and 12:00 Oman. Still private until Tony approves (CH4_AUTO_PUBLISH).

## 2026-11-14 — Channel 4 posts automatically + safer photos
- Tony asked for auto-post: Channel 4 videos now publish by themselves when the quality check is green (a failed check still holds the video private). Set repo variable CH4_AUTO_PUBLISH=0 to hold again.
- Photos with blood/claws (ghost-crawling, woman-fallen-ghost, ghost-over-girl-house, boy-ghost-graveyard) are never thumbnails and are used in videos only when no gentler photo fits (YouTube age-restriction risk). Files kept, nothing deleted.

## 2026-11-14 — Channel 2 also uses the scary photo library
- Little Hope Tales: about 1 picture in 3 may now be one of the realistic scary photos (only if it matches the story, never the bloody ones), mixed with the goblin pictures for more variety. Nothing deleted.

## 2026-11-14 — Channel 4: every story different
- Each Channel 4 video now gets a random hero name (30 men, 30 women), a random place and a random twist, so names, places and plots stop repeating.

## 2026-11-14 — Channel 4 brighter pictures and thumbnails
- Channel 4 video pictures get a brightness/gamma lift (YouTube picks its own frame as thumbnail until the channel is phone-verified, so bright frames matter).
- Channel 4 custom thumbnails (thumb.py) are now brightened (1.12–1.28) instead of darkened (0.55–0.8). Bloody photos stay out of thumbnails (earlier change).

## 2026-11-14 — Photo library v5 (8 new bright Gemini photos)
- Added 46–53: child sleeping with ghost mother, taxi van ghost passenger, haunted tree hands, empty market ghost vendor, healer ritual fire, couple with shadow figure, women washing at river with ghost, schoolboy with shadow monster. Library now 52 photos. Nothing deleted.

## 2026-11-15 — Fix: Night Tales could stop channels 1-3
- Problem: when Channel 4 hit its free AI limit (it has its own Cloudflare account), the robot paused ALL channels, so Channels 1-3 made no videos on 2026-11-14.
- Fix: two separate pauses (pause_dispatch_until for channels 1-3, pause_dispatch_until_ch4 for Channel 4). One no longer stops the other.

## 2026-11-16 — Night Tales: fewer, better videos
- Channel 4 now makes 1 video a day (slot 5, ready 6 AM Oman). Slot 6 (12 PM) switched off. Reason: YouTube's July 2026 policy does not pay for repetitive/mass-produced content.
- Channel 4 uses moving clips (LTX-Video on free Kaggle GPU) mixed with photos by default (LTX_CHANNELS default "4"). If Kaggle fails it falls back to photos automatically. Not yet tested on Channel 4.
- Previous behaviour is in git history (commit before this one).

## 2026-11-16 — Safer for the new YouTube rules (fewer videos, honest titles, more variety)
- Why: YouTube's 2026 rules do not pay for mass-produced, repetitive AI videos. Research report read; channels ranked by risk.
- Channel 1 now posts 4 days a week (Mon, Wed, Fri, Sun), Channel 3 four days (Tue, Thu, Sat, Sun), Channel 4 four days (Mon, Wed, Fri, Sat), Channel 2 stays 3 days (Mon, Wed, Sat). Before: Channels 1, 3 and 4 posted every day. (src/server/catchup.ts: CH1_DAYS, CH3_DAYS, CH4_DAYS). Old version is in git history.
- Titles: `cleanTitle()` in run.mjs removes "true story", "real footage", "caught on camera" and similar claims (our stories are fiction). Used on the outline title and again at upload.
- Music: each video picks a track at random and starts at a random point, so videos do not all begin the same.
- Descriptions already say "original fiction"; unchanged.
- Still needs Tony in YouTube Studio: phone verification, "Not made for kids", AI-made label, accept new YPP terms before 2027-01-31.

## 2026-11-16 — Video descriptions no longer promise "every day"
- Channels now post 3-4 days a week, so the auto descriptions for Channel 1 and 3 say "every week" instead of "every day" (honest metadata, YouTube spam rule).
- Night Tales (Channel 4) got a new no-blood banner (file NightTales_banner_v2_nogore.jpg; old banner kept). Little Hope Tales and Wild Wonders World banners and pictures checked: fine.
- Tony still to edit in Studio: Wild Wonders World channel text/banner say "a new documentary every day"; Little Hope Tales channel text says "a new one every day".

## 2026-11-16 — Thumbnails no longer repeat (Channels 1-3)
- Why: Channel 1 had the same crying-woman picture on two videos and the same shocked-face picture on two others. YouTube treats "same video, new names" as mass-produced.
- Thumbnail style (Tony's face / AI person / scene) now rotates by date instead of random. Library pictures for Channels 1-3 rotate by date (9 pictures = no repeat inside about 9 days). Tony's face never repeats the previous video's face. Channel 4 stays random (52 pictures).
- Only 9 library pictures exist for Channel 1: adding more pictures makes it even safer. Old behaviour is in git history (commit before this one).

## 2026-11-17 — Little Hope Tales video held private: black screen fix
- What happened: the 2026-11-16 23:30 UTC video ("3 Scary Apartment Stories", Channel 2) ran out of the free AI picture allowance part-way, and some scenes got no picture. Result: 66 seconds of black screen in a 21-minute video. The quality check correctly kept it PRIVATE (and its 2 Shorts private). All other videos that day passed the check and were published.
- Fix (run.mjs): on Channel 2, when the picture maker fails, use a gentle (non-bloody) library photo that matches the story instead of leaving the screen black. Before: kept the last picture or showed black. Old version in git history.
- Note: the free AI allowance is shared, so fewer videos per week (see 2026-11-16) also helps.
- Open: that one held video is still private in Studio; Tony decides whether to make it public.

## 2026-11-18 — Night Tales Uganda photo library: 13 new photos (now 65)
- Added photos 54-66 (Gemini, bright, non-gory): maize seller, fisherwoman, sisters braiding, adungu elder, nurse, goat boy, firewood woman, market stall, church, classroom, bicycle repair, grandmother story, dishes woman. Each has a CH4_PHOTOS entry in run.mjs. No existing photos changed.

## 2026-11-19 — Loud-peak fix
- Videos were held private when the final audio peak touched 0 dB ("audio may be clipping"). Added `alimiter=limit=0.89` after loudnorm in both final mixes (run.mjs) so peaks stay under -1 dB.
- Loud-peak and a-bit-quiet audio no longer hold a video private (logged only). Serious problems (policy risk, no sound, black screen, too short) still hold it.
- Held video no longer leaves a gap: when a video is held private (not Ch4 hold), the workflow starts ONE replacement run (retry=1) with the same inputs. Runs are independent, so a held video never blocks later ones. Needs `actions: write` (added).

## 2026-11-23 — Little Hope Tales (channel 2) stays goblin horror
- Problem: the goblin channel made some non-goblin stories (for example "3 Empty Office Stories") and sometimes used Night Tales (Luganda) photos, so the channels looked mixed.
- Fix: new story ideas for channel 2 must feature a goblin (topicgen.ts); built-in channel-2 topics without "goblin" are skipped (catchup.ts); channel 2 never uses ch4-photos (run.mjs), only its own goblin pictures in thumbs/ch2.
- Previous version kept as git tag `v-before-ch2-goblin-fix` (commit 97bbb0f). Old non-goblin topics already stored in the database are not deleted; they are skipped.
- Not yet verified on a real video run.
- 2026-11-24: Night Tales Uganda (ch4) photo library: added 13 new bright scenes (67-79) from Gemini and their CH4_PHOTOS entries; library now 78 photos. No existing photos changed.
- 2026-11-25: Night Tales Uganda (ch4) photo library: added 3 new bright scenes (80-82) from Gemini (tailor mirror spirit, maize roaster spirit, schoolgirls papyrus swamp) with CH4_PHOTOS entries; library now 81 photos. No existing photos changed.
- 2026-11-26: Night Tales Uganda (ch4) photo library: added 12 new bright scenes (83-94: fisherman wife net, borehole queue, cattle herder, mat weaving, chapati stall, salon, roof repair, skipping rope, kite boy, fig tree ceremony, hill path termite mound, cassava farm) from Gemini with CH4_PHOTOS entries; library now 93 photos. No existing photos changed.
- 2026-11-27: Night Tales Uganda (ch4) photo library: added 13 new bright scenes (95-107: barber mirror, tea pickers, charcoal smoke face, marbles, millet pounding, coffee drying, ferry passenger, blacksmith shadow, old couple bench, sugarcane girl, taxi park, dormitory bunk, lullaby crib) from Gemini with CH4_PHOTOS entries; library now 106 photos. No existing photos changed.
- 2026-11-27 (2nd batch): Night Tales Uganda (ch4) photo library: added 10 more bright scenes (108-117: fish smoking, brick wheelbarrow, radio repair, pineapple umbrella, choir, water tank reflection, market bicycle, goat market, matooke steaming, teacher doorway) from Gemini with CH4_PHOTOS entries; library now 116 photos. No existing photos changed.
- 2026-11-29: Stage 1 upgrade (old version: tag v-before-stage1, backup docs/growth.ts.v-before-stage1.bak). Tony Ninsiima topics rotate 5 story formats (single long story, part 1 of 3-part series, "what happened next", letter/voice message, two timelines) — src/server/topicgen.ts. Weekly Telegram report now ends with "Progress to getting paid" (subs of 1,000 and watch hours of 4,000, last 365 days) for all 4 channels, real YouTube numbers — src/server/growth.ts. Checked: TypeScript compiles clean. NOT yet verified live (needs deploy, then the next Sunday report).
- 2026-11-29: Night Tales Uganda (ch4) photo library: added 17 new bright scenes (118-134: market tomato reflection, boda bridge, coffee eyes, bicycle shadow, elders courtyard, beach net mender, wedding photographer, rag doll shadow, sewing hands, rice scarecrow, clinic faceless doctor, safari ants, radio studio, cassava roof children, coach window, welder sparks, grave flowers) from Gemini with CH4_PHOTOS entries; 8 near-duplicate scenes kept in ch4-photos/unused.
- 2026-11-29: Stage 2B hook upgrade (old: tag v-before-stage2, docs/autoscript.ts.v-before-stage2.bak). Script prompts now force a gripping first 3 sentences and start the real story within 30 seconds (outline + first section only) — src/server/autoscript.ts. TypeScript compiles clean. Not yet verified on a real video.
- 2026-11-29: Stage 2A series mode (old: tag v-before-series, docs/topicgen.ts.v-before-series.bak). When a Tony Ninsiima premise gets the '3-part series' format, it is saved as Part 1 and Parts 2 and 3 are queued right behind it with the same hero/names — src/server/topicgen.ts. TypeScript compiles clean. NOT yet verified live; playlists not built yet (Tony can group parts in Studio).
- 2026-11-29: Stage 2C titles (old: tag v-before-titles, docs/autoscript.ts.v-before-titles.bak). Tony Ninsiima and Wild Wonders titles now use clear, search-friendly English aimed at USA/UK/Canada viewers, keep honest, keep Part numbers — src/server/autoscript.ts. TypeScript compiles clean. Not yet verified on a real video.
- 2026-11-29: Master upgrade, video arrangement (old: tag v-before-video-upgrade, docs/run.mjs.v-before-video-upgrade.bak). Pictures now use 4 camera moves (zoom in, zoom out, zoom in + drift left, zoom in + drift right) instead of 2, and each new picture fades in softly (0.4 s) — scripts/video-bot/run.mjs. Tested: node syntax OK; all 4 moves rendered with real ffmpeg on a test picture, no black borders. NOT yet verified on a real video run.
- 2026-11-29: Same 4 camera moves added for Channel 3's pictures (scripts/video-bot/run.mjs). Channel 3 mostly uses moving stock/NASA clips, which are unchanged. Syntax OK; math same as the tested moves.
- 2026-11-29: Shorts call-to-action (old: tag v-before-shorts-cta, docs/run.mjs.v-before-shorts-cta.bak). Last ~8 seconds of every Short now show yellow text 'Watch the full story/video' + 'on our channel - Subscribe!' — scripts/video-bot/run.mjs. Tested: node syntax OK and a real ffmpeg render of the same filter shows the text. NOT yet verified on a real Short. Description link and comment link already existed.
- 2026-11-30: Night Tales (Ch4) photos 135-159 added (25 new bright Uganda ghost scenes from Gemini: sweet-potato girl, beekeeper, gomesi mirror, shoe shiner, Rwenzori hikers, laundry line, matatu face, egg girl, pool bar, school assembly, steam face, boda garage, pineapple twins, haircut mirror, sunflower field, hyacinth canoe, reading family, car wash, groundnut grinding, bakery, church bell, hospital nurse, Bwindi, wedding cake, ice cream queue) + CH4_PHOTOS entries in scripts/video-bot/run.mjs. Nothing deleted or overwritten. node --check OK; not yet tested in a real video run.
- 2026-12-04: FOUND: Wild Wonders (slot 3) was connected to the Tony Ninsiima Google account on 2026-11-20 17:06, so Wild Wonders videos/Shorts since then were posted on Tony Ninsiima. Added a guard in src/routes/api/automation/youtube-token.ts: channels 2-4 are refused if their channel is the same as the main channel or another slot (old: tag v-before-wrongchannel-guard). Tony must reconnect Wild Wonders with its own Google account. TypeScript compiles clean. Not deployed yet.
- 2026-12-04: Tony chose 1 video EVERY DAY on all 4 channels (old: tag v-before-daily, docs/catchup.ts.v-before-daily.bak). New start times (UTC): Ch1 20:17 (~4 PM New York / 9 PM London), Ch2 21:17, Ch3 19:17 (unchanged), Ch4 15:30 (~7 PM Uganda; was 01:30 = 4:30 AM Uganda). src/server/catchup.ts. Tests: 133/133 pass.
- 2026-12-04: Thumbnails (old: tag v-before-thumbs, backups docs/*.v-before-thumbs.bak). AI outline now also returns a 2-4 word 'Thumb' text; thumbnails use it in bigger letters (170 px), brighter background (0.85-1.02, was 0.55-0.8), more contrast + sharpening, and a red 'PART N' badge for series. Files: src/server/autoscript.ts, scripts/video-bot/run.mjs, scripts/video-bot/thumb.py. Tested: TypeScript clean, node/python syntax OK, two test thumbnails rendered and checked by eye. Not yet seen on a real video.
- 2026-12-04: Checked last 4 runs: music present on all; Night Tales Uganda custom thumbnails fail with 403 (channel needs phone verification in YouTube) — Tony's step.
- 2026-12-04: Google sign-in now always shows the account chooser (prompt=consent select_account) so Tony can pick the Wild Wonders account instead of the first signed-in one (old: tag v-before-select-account). src/server/google.ts. google tests 13/13 pass.
- 2026-12-05: Little Hope Tales video of 4 Dec was skipped: 'Workers AI could not make the voiceover' (free daily AI allowance used up; with daily posting Ch2 is the 3rd/4th video of the UTC day). Fix: Ch2 now uses the free Kokoro voice (am_michael, already in code) that runs inside GitHub, not the shared allowance. Default KOKORO_CHANNELS '3' -> '2,3' in .github/workflows/video-bot.yml and scripts/video-bot/run.mjs (old: tag v-before-ch2-kokoro). Syntax + YAML OK.
- 2026-12-05: Little Hope Tales pictures came out almost black (prompt asked for 'dark night photograph, deep shadows, muted colors'). Now: bright, clearly visible cinematic horror stills with a small goblin visible, no gore; plus a brightness lift in the video (eq=brightness=0.06:gamma=1.35) and bright thumbnails like Night Tales (old: tag v-before-ch2-bright, docs/run.mjs.v-before-ch2-bright.bak). Tested: syntax OK; filter test raised a dark test picture's brightness 75 -> 123 (of 255). Not yet seen on a real Ch2 video.
- 2026-12-05: New tool 'Hide videos (make private, never delete)': .github/workflows/hide-videos.yml + scripts/video-bot/hide.mjs. Used to hide the black Little Hope Tales video xpxViDi6mII and its 2 Shorts (KKNJjmv44Dw, vDf0J8eB2-k) on Tony's OK.
- 2026-12-05: 'Make videos public' page now leaves off videos listed in new D1 table hidden_videos (created today; holds the 3 black Ch2 videos xpxViDi6mII, KKNJjmv44Dw, vDf0J8eB2-k). They stay private on YouTube, not deleted. src/server/gopublic.ts (old: tag v-before-hidden-list). TypeScript clean.
- 2026-12-07: Night Tales Uganda (Ch4) photo library: +5 new scenes (bead-maker girl, roadside stall, bus conductor, potter, village video hall); library now 169 photos. Gemini made 11 more today but the browser would not save them to Downloads, so they were not added.
- 2026-12-08: SAFETY. Wild Wonders video 'Hidden Earth Found' (GzB0NIHP1hw, Short rzQugA5T1Nw, 7 Dec) showed a medical/explicit-looking clip. Likely source: Wikimedia Commons (no safe-search). Removed Wikimedia from all clip source lists; Internet Archive films now skipped if title/subject/description mentions body, sex, medicine, surgery, birth, disease etc. src/server/clips.ts, test updated (old: tag v-before-clip-safety, docs/clips.ts.v-before-clip-safety.bak). Tests 133/133 pass. The video itself still needs Tony's OK to hide.
- 2026-12-10: Night Tales Uganda (Ch4) photo library: +9 new scenes (street grill, scripture reading, nursery nap room, groundnut sorting, lake porter, barber client, banana-leaf cook, rainy umbrella street, ox plough hillside); library now 178 photos. These were Gemini photos from 7 Dec found in Downloads. Gemini's in-page downloads did not save today, so today's new images are still waiting.
- 2026-12-10: Night Tales Uganda (Ch4) photo library: +6 more new Gemini scenes today (hand pump girl, bus park groundnut seller, duck herder boy, thumb piano elder ancestors, pregnant woman on road, phone repair kiosk); library now 184 photos. Gemini works, about 13 per day. 6 repeats of existing scenes were skipped.
- 2026-12-11: Night Tales Uganda (Ch4) photo library: +10 new Gemini scenes (boda mechanic, grandmother beans, card game, hair salon dryer, goat boy lake, bicycle bananas old man, clinic queue, net-mending fisherman, jerrycan girl, phone-charging kiosk); library now 194 photos. 3 more (school bus, pineapple seller, choir) did not save to Downloads.
- 2026-12-14: Night Tales Uganda (Ch4) photo library: +12 new scenes (rooftop solar installer, village chief court, kerosene homework, mukene fish drying, bridal shower, pumpkin farm boy, Murchison guide, school porridge cook, turkey herder boy, mobile money agent, papyrus basket weaver, wedding drummers); library now 206.

## 15 Dec 2026 - Post Tony's own ready-made videos
- New `scripts/video-bot/post-file.mjs` + `.github/workflows/post-video.yml`: uploads one video file Tony made himself to a chosen channel (public now, or scheduled with publish_at). Files are held on a separate branch `video-inbox` (folder inbox/). Nothing existing was changed or deleted.
- First use: "Cenote" Part 1 and Part 2 (2 vertical Shorts) to channel 1.

## 15 Dec 2026 - Bad clip guard
- Wild Wonders shark run failed: a downloaded clip had no picture stream (ffmpeg "Stream map 0:v:0 matches no streams"). run.mjs now checks each clip with ffprobe and uses a plain background instead of stopping. Old copy: docs/run.mjs.v-before-badclip-guard.bak.

## 16 Dec 2026 - Ch4 photos +13
- Night Tales Uganda photo library: +13 new different scenes (202-214: baby naming, river boys, hopscotch, car mechanic, boda passenger, omweso/chess elders, night askari, papyrus weaver, pharmacy, tailor girl window, puncture repair, vegetable cart, firewood women). Added to CH4_PHOTOS in run.mjs. Nothing deleted or overwritten. Library now 219 photos.

## 16 Dec 2026 - Night Tales voice fix
- Sunbird (Luganda voice) sometimes returned empty audio and the whole video failed 4 times (Part 3 island fisherman). Now each piece is retried 3 times, then cleaned, then split smaller; a piece that still fails is skipped (video fails only if more than 30% is missing). Backup: docs/run.mjs.v-before-sunbird-retry.bak. Syntax checked only; not yet proven on a real run.

## 17 Dec 2026 - Channel check + backup voice
- Found: 15 Dec Ch1/Ch2/Ch3 scheduled videos did not run and 16 Dec Ch2 did not run (main channels paused because the free Workers AI allowance was used up). 16 Dec Ch1 made no video: the Edge voice was blocked and the Workers AI backup voice was used up (run still showed green).
- Fix: the free Kokoro voice is now installed for channels 1-3 and used as backup when Edge is blocked (channel 1 backup voice am_michael, male). Once the backup starts, the whole video keeps one voice. Backups: docs/run.mjs.v-before-kokoro-backup.bak, docs/video-bot.yml.v-before-kokoro-backup.bak. Syntax checked only; not yet proven on a real run.

## 21 Dec 2026 - Ch4 photos +13
- Night Tales Uganda photo library: +13 new scenes (215-227: nsenene catcher, Katwe salt raker, bark cloth maker, cotton picker, carpenter chair, milkman, photo studio, tyre swing, vanilla farmer, school library, petrol station, Entebbe airport, shea nut tree). Added to CH4_PHOTOS in run.mjs. Made with Gemini. Nothing deleted or overwritten. Library now 232 photos.

## 21 Dec 2026 - Ch4 photos +6 more (backup tools)
- +6 new scenes (228-233: Karamoja granary and netball from ChatGPT; Sipi falls, crested cranes, canoe builder, spear and shield from Leonardo). Added to CH4_PHOTOS. Nothing deleted or overwritten. Library now 238 photos.
