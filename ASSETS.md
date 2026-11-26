# Photo sources

Photographs and helmet images: https://landonorris.com/ — original CDN links retained in reference.html. Copyright remains with the respective owners; no redistribution license is asserted. This private design preview is not an official Lando Norris site.

Fonts: Oswald and Golos Text, Google Fonts, SIL Open Font License.

3D: embedded Sketchfab viewer, shunqi, F1 2025 McLaren MCL39, https://sketchfab.com/3d-models/f1-2025-mclaren-mcl39-c6194270002b401bb25be7e35ab56e34 .

## Intro portrait update
Front portrait diffuse, alpha and depth textures, helmet-21.glb geometry, shell textures and glass BaseColor/Normal/Roughness textures: https://assets.itsoffbrand.io/lando/gl/ (assets used by landonorris.com, OFF+BRAND). Used in this owner-private design preview; rights remain with the original owners. Reference scene studied for its registered geometry, subtle wireframe and curved screen-space reveal. The standalone scene and reveal implementation live in portrait.js; the original site's application bundle is not loaded or executed.
Three.js r170, MIT; license bundled in dist/vendor/THREE-LICENSE.txt.

## Desktop editorial update
Black/lime organic SVG pattern and three fan-poster compositions: created for this archive using code-native graphics and existing credited official photography. Not attributed to an external fan artist.

Replacement helmet photographs: Japan 2024, official LandoNorris.com cutout; Japan 2025, Liberty Walk Europe (https://libertywalk-eu.com/blogs/news/lando-norris-f1-gp-helmet-%F0%9F%98%8D); Las Vegas 2025, official Lando Norris Store LNxWB miniature replica (https://landonorris.store/collections/lnxwb); Mugello 2020, KV Design / Instagram as published by Sky Sport (https://sport.sky.it/formula-1/2020/09/12/f1-gp-mugello-norris-casco). Sources and replica status are displayed in each helmet detail.

## Pinterest / kinetic desktop update
Images discovered in the visible Pinterest search results for `lando norris monster energy` and `lando norris fan art poster`. Original creator metadata was not exposed in the logged-out preview; no creator identity or reuse license is asserted. Used as background collage material in this owner-private preview. The archive does not claim authorship of these images.

- monster-can.jpg: https://i.pinimg.com/originals/09/8a/19/098a19f807efde87ef2e181cfe6239dc.jpg
- monster-poster.jpg: https://i.pinimg.com/originals/ee/09/52/ee09529bd167f14efb5f4c5975b4c8fa.jpg
- monster-art.jpg: https://i.pinimg.com/originals/22/8c/a0/228ca0590a154c5d93e9696a97342aeb.jpg
- monster-brand.png: https://i.pinimg.com/originals/d5/62/de/d562de8d039208492d39f9d91f778a03.png
- fan-collage.png: https://i.pinimg.com/originals/d0/fc/c2/d0fcc2fde054beda79d4f13ede4bb069.png
- fan-grid.png: https://i.pinimg.com/originals/ea/85/8d/ea858db1ec9d24c5bb09c3196497e42c.png

Product history checked against Monster Energy's Lando Norris Zero Sugar page: https://www.monsterenergy.com/en-gb/energy-drinks/monster-energy/lando-norris-zero-sugar/


## Version 6 — historical archive photographs

Each photograph has a source and caption in `dist/archive-photos.js`. Three early childhood pictures have no confirmed exact capture year and are explicitly marked as undated; article year and photograph date are separate. All new archive covers use distinct local files.

Additional Pinterest poster: https://i.pinimg.com/originals/e2/5f/6c/e25f6c85fcf95b5c586f6b17022e2377.png (artist not established; fan artwork, no ownership claimed).

2025 title chapter: standings from FIA 2025 classifications; race reports linked next to each episode. Final points Norris 423, Verstappen 421, Piastri 410. The chapter chart includes sprint points accumulated within each GP weekend.


## Version 7 — 2025 episode photography and background collage

12 distinct episode photographs and their original URLs/credits are listed in dist/title-photos.js. Australia and Azerbaijan use contemporary race images from the F1 title timeline; the other images come from FIA/F1 reports linked by each photograph. Canada is a frame from the official race footage. Background fan art reuses the credited Pinterest assets, under a dark readability mask; race motifs are original SVG graphics.

Two replacement Austrian 2020 photographs: Formula 1, https://www.formula1.com/en/latest/article/analysis-how-norris-beat-hamilton-to-the-podium-with-one-amazing-lap.4V4HGsCaUhRDRsjhPPPUaF.4V4HGsCaUhRDRsjhPPPUaF (analysis source); celebration photograph: https://www.formula1.com/en/latest/article/speechless-maiden-podium-finisher-norris-says-i-thought-i-fudged-it-up.1BaTwJwpCf8VMcs1y8BYDq ; on-track photograph: https://www.mclaren.com/racing/heritage/formula-1/mclarens-nine-most-legendary-laps/ .


## Electric edition / version 8

Typography: Unbounded, Caveat and Rubik Mono One, downloaded from Google Fonts and served locally; original Oswald and Golos Text retained for the hero and reading text. Original code-native LN4 badge, racing ticket and smiley stickers; fan-art imagery retains its earlier credits. Palette updated to neutral black, fluorescent lime, white and small cobalt accents.


## Version 10 / user-provided background artwork
Six reference images provided by the user are stored unchanged as supplied-art-1.png through supplied-art-6.png. They include a signature composition, NOR badge, halftone portrait, championship number artwork, LN monogram and sponsor sticker sheet. Artwork and trademarks belong to their respective owners. Liquid helmet reveal uses a locally generated, fading brush mask; no external application code.


## Version 11 / full background collage
Distinct artwork URLs discovered from Pinterest and public sticker listings are retained in dist/pin-wall-data.js. Creators retain ownership; Pinterest origin does not establish a reuse license. Known sticker listing: OliveEmberandRose / Etsy; Grid Sticker bundle: gridsticker.com. User supplied artwork retains its original credits.
# Web delivery optimization


The optimization pass creates WebP delivery copies of the existing credited photographs and fan art, keeping their content and attribution. Background artwork is capped at 1200 px and photographs at 1800 px. Original source URLs remain in the gallery records. `optimization-report.json` records the byte counts for 76 converted images.

The cursor reveal uses the project's own `ink-field.js` feedback shader, observed against the interaction at https://landonorris.com/. No reference-site application bundle is loaded or executed by this site.

# Personal chapters / November 2026

- Evolution: historical photographs and source captions reused from `dist/archive-photos.js`; 2025 final photograph from `dist/title-photos.js`. Helmet thumbnails retain original source records in `dist/helmet-catalog.js`. Career context: McLaren's Road to Victory and McLaren's confirmation of the 2026 number change.
- `personal/self-portrait.webp`: Lando's mirror self-portrait, Monaco 2023, from the official Photography & Film gallery at https://landonorris.com/off-track . Original: https://cdn.prod.website-files.com/67b5a02dc5d338960b17a7e9/67e6f5a3b5e49e3f051e3b0d_ln4-off-t-h-img-2.webp . Only this confirmed self-portrait is presented as his photographic work; other posts link to the original @lando.jpg account.
- Photography context: direct interview https://vogue.ph/lifestyle/19-minutes-with-lando-norris-the-surprise-winner-of-the-miami-formula-1-race/ . Original photo post: https://www.instagram.com/p/CjYAfr2o9HD/ . Instagram content is linked, not embedded or copied without verification.
- Number 4: Lando's explanation reported at https://www.autosport.com/f1/news/lando-norris-didnt-want-to-be-valentino-rossi-copycat-with-46-5286249/5286249/ . Logo announcement: https://x.com/LandoNorris/status/1094207177370357766 . Number 1: https://www.mclaren.com/racing/team/lando-norris/lando-to-use-number-1-in-2026-as-world-champion/ . Logo art uses supplied-art-5.webp, previously supplied by the user.
- `personal/milk.webp`: official Sky Sports F1 video thumbnail, https://www.youtube.com/watch?v=7NPcHogEe88 .
- `personal/laugh.webp`: Formula 1 article's lead photo, https://www.formula1.com/en/latest/article/f1s-next-team-mate-bromance-heres-norris-and-ricciardo-the-story-so-far.ZWuIomTu3V1KweueFnB3E . Same first-party article verifies Silverstone 2019 press-conference context and Austria 2019 radio context. Photo is labelled as article illustration, not as a frame from the press conference.
- `personal/trophy.webp`: image from Formula 1's account of the Hungary 2023 trophy incident and apology, https://www.formula1.com/en/latest/article/it-was-never-my-intention-to-do-such-a-thing-norris-apologises-for-breaking.3XkFePhhJWUIo6shWMrdSq .
- Baldo Norris: https://www.formula1.com/en/latest/article/lando-norris-keeps-promise-to-shave-his-head-for-charity.5nLQZFSDykJNoApmoXLWlX . Its legacy photograph returns 404, so the card uses an original typographic treatment instead of an unrelated image.
- All four new raster assets are locally hosted WebP; original photographs and thumbnails remain the property of their respective owners. No new external scripts, players, tracking or runtime libraries were added.

