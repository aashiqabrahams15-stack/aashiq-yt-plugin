# Lovelle Adorned: tips from 12 Instagram reels, checked against the live site

Checked 24 Dec 2026 on https://lovelle-adorned.vercel.app (phone 390px and desktop 1440px).
Reels were watched as 24 frames each plus a speech transcript. Claims made in reels are the creators' own, not proven.

## Verdict
The design is already good. It avoids nearly every "AI-made" sign the reels list. What is missing is the business side:
WhatsApp link preview, speed, Google basics, policies. Do NOT redesign it. Fix these in order.

## Do now (no client answer needed)
1. **WhatsApp/Instagram link preview.** There are no Open Graph tags, and this shop sells through WhatsApp.
   Add og:title, og:description, og:url, og:type, twitter:card and og:image (absolute URL, 1200x630 JPG, under 300 KB)
   using a real product photo. Test by sending the link to yourself.
2. **Speed.** The page is one 5.1 MB HTML file with 31 photos inside it (4.25 MB sent). On a simulated slow 4G phone the
   first big picture showed in about 2 s, but the full load took 20 s. The browser cannot lazy-load photos stored inside the HTML.
   For Vercel, save photos as separate .webp files, keep loading="lazy" below the first screen, add srcset for phones.
   Target: under 1 MB before scrolling. The single-file version can stay for the Claude artifact link.
3. **Real page addresses.** Collections, Story and Contact are #hash views of one page, so Google sees one page.
   Make /collections, /story, /contact, each with its own title and description (the description is now the same everywhere).
   Keep the old # links working. Best later step: one page per product, so a product link shows its own photo in WhatsApp.
4. **robots.txt, sitemap.xml, custom 404.** All missing; a wrong address shows Vercel's plain text. The 404 needs the brand look,
   a Collections link and a WhatsApp link. A wrong # link also silently leaves the visitor where they were.
5. **Order button always in reach on phones.** Nothing is sticky now. Add one slim "Ask on WhatsApp" bar after the first
   screen, hidden while an order button or form is visible. Do not cover content.
6. **Product data for Google.** JSON-LD Product with name, photo, ZAR price. Only add stock status or ratings if the client confirms them.

## Ask the client first (never invent these)
1. **Are "diamond" pieces real diamonds?** "Gold diamond ring" at R110 and "Double diamond necklace" at R120 read as real
   diamonds. If they are crystal or cubic zirconia, rename them (for example "crystal ring"). Same check for "Gold" (plated? steel?).
   This is the biggest trust and legal risk on the site.
2. Delivery areas, cost and time; how to pay; returns and exchanges. None of this is on the site, and buyers ask it first.
3. Business name, town and email for the footer. South African law (ECT Act) expects online sellers to show details like these,
   and usually gives buyers a 7-day return right. Have the client confirm the final wording.
4. Privacy and terms pages: the forms ask for names and pass them to WhatsApp. Keep them short and true.
5. 2 or 3 daylight photos of a person wearing her pieces, to replace the AI woman and cheetah. The user said
   "I don't want fake looking stuff", and that woman wears jewellery that is not for sale.
6. Real customer messages or reviews, with permission. Never write fake ones.

## Later: the domain (R cost checked at purchase)
- Buy the domain, connect it in Vercel, then update og:url, canonical and sitemap to it.
- Google Search Console: add the domain, submit sitemap.xml.
- Email subdomains and SPF/DKIM/DMARC only matter once the shop sends email. An app. subdomain is not needed.
- Vercel's free Hobby plan is for non-commercial use. A client shop needs a paid plan or a host whose free plan allows business use. Check before launch.
- Simple privacy-friendly analytics. A cookie banner is only needed if something sets non-essential cookies.

## The "looks AI-made" checklist (reels 6 and 8) against Lovelle
| Sign | Lovelle |
|---|---|
| Harsh gradients, glow orbs, glass, neon, purple and black | Clear |
| Emojis, sparkles, arrows on buttons, dot grids, terminal windows | Clear |
| Em dashes, "it's not X, it's Y" | Clear |
| Inter, Geist, Space Grotesk, Instrument Serif | Clear (Gilda Display, Old Standard, Figtree) |
| Fake reviews, invented stats, pills and eyebrows above headings | Clear |
| Sections fading in on scroll | Clear |
| Cream background | PRESENT. Impeccable's scan flagged only this. It suits the oxblood and gold brand, so keep it, or test more oxblood and photo sections |
| Three cards in a row | PRESENT twice, one after the other (category tiles, then This summer). Make one of them different: one big photo plus two small |
| Very short paired sentences | PRESENT: "One is enough. Three is better." Keep one at most |
| No terms or privacy | PRESENT: see above |

## Optional: one premium moment (reel 6's six steps, adapted)
Giant type, product cut out in front of it, one light direction with a real shadow, about 60% empty space, real facts in corners,
one small movement. Good for a single feature section, for example the real gold bangle over "Lovelle" on oxblood, replacing
"Made to be looked at twice". CSS: title z-index 1, cutout z-index 2. Skip the reel's glass dock: reel 8 lists glass as an AI sign.
Respect prefers-reduced-motion. Needs a sharp real photo; do not AI-generate the product.

## How to make websites like this (repeatable recipe)
1. **Facts first:** real photos, prices, contact, policies, one main action.
2. **References, not adjectives:** pick 2 or 3 sites. styles.refero.design (design file to paste into Claude), mobbin.com (app screens),
   awwwards.com (judged sites), cosmos.so (mood images), 60fps.design (movement). Borrow layout ideas, never copy a brand.
3. **Set the rules:** colours, two fonts, spacing, what is banned (the table above).
4. **Build one section at a time**, phone first.
5. **Review:** run Impeccable's scan, then look at real phone and desktop screenshots.
6. **Launch list:** 404, titles, descriptions, share image, favicon, robots, sitemap, alt text, form errors, thank-you state, policies, analytics.

Starter prompt:
> Build a site for [business]. Main action: [order on WhatsApp]. Use only the facts and photos I give you; ask for anything missing.
> Take layout ideas from these references: [links or screenshots]. Colours: [..]. Fonts: [..].
> Avoid the signs in my "looks AI-made" checklist. Phone first. Then open it in a real browser at 390px and 1440px,
> test every button, and list what you could not check.

## Skills
Source was read, but not every line. Install on the PC's E: drive (C: is full).
| Skill | Use | Notes |
|---|---|---|
| Impeccable (pbakaus/impeccable) | Design audit and polish | Best fit. Quick scan without installing: `npx impeccable detect <url>`. May download a helper program; has optional telemetry (`DO_NOT_TRACK=1` turns it off) |
| Emil Kowalski (emilkowalski/skills) | Animation and small details | `npx skills@latest add emilkowalski/skills`. Take emil-design-eng, review-animations, fix-layout-shift |
| Taste (Leonxlnx/taste-skill) | Starting a NEW site | 122 MB, and it adds a hook that runs its checker when Claude finishes. Skip for Lovelle. Its small taste-copywriting skill is fine |
| Playwright | Real browser testing | Lovelle session already tests in Chrome |
| Figma MCP | Only if a Figma design exists | Not needed |
| Illyism/seo-skills | SEO | Probably the open-source set shown in reel 1. Look at it after the domain is live. Not installed or reviewed |

## The 12 reels
1. DhNlogGqmyQ (kayvon.ai): daily Claude SEO prompt. Useful idea: fix broken pages, improve pages ranked 8 to 20. "First page for every keyword" is hype; daily automatic rewriting is not needed for 16 products.
2. DezDKtehnGW (buildwithnico): after buying a domain: app subdomain, email subdomains, sitemap plus Search Console.
3. Df3-5txPLfU (simrann_sayss): six sellable systems: WhatsApp agent, website builder, voice agent, Facebook ads, cold email, assistant. WhatsApp quick replies fit Lovelle; start with the free WhatsApp Business app.
4. DhImZUfvqI3 (roman_ykvlv): 19 launch checks. Used for the "Do now" list.
5. DfTbBe_tXCT (lookout.connect): startup tool list, about $21 a month. Lovelle needs only hosting and a domain, not Supabase, Clerk, Redis or Pinecone.
6. DgJsZRpztOv (ali.builds.things): 20 AI signs, then a six-step premium hero.
7. DhHOqdAOpnu (bendoescareer): five reference sites.
8. DcEJDHBTyPY (aj.on.ai): 30 signs a site is vibe-coded.
9. DerxrOmTkCt (petergriffin.ai): Impeccable, Emil and Taste skills, plus Figma and Playwright.
10. DgTFMiLSWId (ariacodez): Claude finds old sites, rebuilds them, sends a preview through the contact form.
11. DeDC1iqtx8B (oliverr.builds): preview-first website sales. Says 37 sold at first, then 27; 3,000 texts to 27 sales is 0.9%.
12. DhDs2HEqKLm (kayvon.ai): a skill that finds skills. Matches find-skills, already installed in the cloud setup.

## Selling websites (reels 10 and 11)
The good part is showing a finished preview before asking for money; Lovelle can be the portfolio piece, with the client's permission.
Do not mass-text or pose as a customer: South Africa's POPIA restricts unsolicited electronic marketing, and it hurts trust.
Pick 5 local businesses, visit or call, say who you are, show one preview. Never publish a preview that looks like their official site.
