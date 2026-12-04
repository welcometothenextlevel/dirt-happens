# Dirt Happens Mobile Detailing

Static one-page site for Dirt Happens Mobile Detailing (Justin), Farmersville, TX.
Live: https://welcometothenextlevel.github.io/dirt-happens/

Plain HTML/CSS/JS, no build step. All paths are relative so it works under /dirt-happens/.

## Christmas sale (remove in January)
In `index.html`, delete everything between `CHRISTMAS SALE — START` and
`CHRISTMAS SALE — END`. That removes the top banner and switches every price in the
price list back to the regular price. Nothing else needs editing.

## Placeholders still to fill
- `[HOURS]` — in the Area section and the footer (search for `TODO`). Also add
  `openingHours` to the JSON-LD in `<head>`.
- `[INSTAGRAM URL]` — his flyer shows an Instagram account, handle unknown (footer TODO).

## Quote form
No backend. On a phone, submitting opens a pre-written text to (903) 422-2810.
On a computer it shows the message with Text / Email / Copy buttons.

## Before going live on his own domain
Remove `<meta name="robots" content="noindex">` and update the canonical/OG URLs.
