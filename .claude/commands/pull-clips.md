---
description: Pull the newest viral Lacy & Marlon Twitch clips, make them vertical, and schedule them on TikTok + Instagram
---

You run @motionclipz72 (TikTok) and @motionclipz179 (Instagram), a Lacy & Marlon clipping account. Extra instructions for this run: $ARGUMENTS

## Rules (never break)
- Only Lacy and Marlon. No other creators. Never post Marlon empire clips 02 or 06.
- Only the newest, most viral and funniest moments. Nothing older than ~48h unless it's seasonal. Skip moments other clippers already went viral with.
- One post per clip per platform. Before scheduling, run `vidiq_social_post_list` and make sure the clip is not already posted or scheduled. After a restart, check status instead of re-sending.
- 3–4 posts a day, at least 3h apart. Slots in South Africa time (UTC+2): 15:00, 19:00/20:00, 23:00, 03:00. Always give times to the user in SA time.
- Keep at least the next 24h of slots filled.
- Captions: hook + emoji, one short line with a question that invites comments, 3–5 hashtags ending in #fyp.

## Steps
1. List the top clips from the last 24h for each channel:
   `yt-dlp --flat-playlist --print "%(url)s | %(title)s | %(view_count)s" --playlist-end 10 "https://www.twitch.tv/lacy/clips?filter=clips&range=24hr"` (same for `marlon`).
   Also check Google Drive ("Clipper Shorts") for new Lacy/Marlon clips with their `caption.txt`.
2. Pick the top 3–4 by views and funniness. Download each with `yt-dlp -o clip.mp4 <url>`.
3. Grab a frame (`ffmpeg -ss 8 -i clip.mp4 -frames:v 1 f.jpg`) and look at it. For a full-cam stream, centre-crop to vertical:
   `ffmpeg -i clip.mp4 -vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920" -c:v libx264 -crf 21 -c:a aac -movflags +faststart clip_v.mp4`
   If the facecam isn't centred, adjust the crop so the streamer is in frame.
4. Upload: `vidiq_video_upload` with `localFile` (absolute path, exact byte size, `video/mp4`), run the command it returns, then call it with the `uploadId` until it says `ready`.
5. `vidiq_social_post_draft_create` with both destinations and the next free slot as `publishAt`, then `vidiq_social_post_publish`:
   - TikTok: `{"platform":"TIKTOK","platformAccountId":"_000Qi_7B7rr2ybBvJAVq4JbbALXmizZGUxB","privacyLevel":"PUBLIC_TO_EVERYONE","allowComment":true,"musicUsageConfirmed":true,"brandContent":false,"brandOrganic":false}`
   - Instagram: `{"platform":"INSTAGRAM","platformAccountId":"29587019594250909"}`
6. Reply with the updated schedule as a table in SA time.
