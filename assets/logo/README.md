# Logo

A person whose head is a video window. The extension keeps the other person on your screen, and the mark says that without the stacked windows that every picture-in-picture tool uses. In the wordmark the same window floats above the "i".

## Files

| File                           | Use                                                                    |
| ------------------------------ | ---------------------------------------------------------------------- |
| `mark.svg`                     | Ink tile. Extension icon at 48px and up, store listing                 |
| `mark-small.svg`               | Drawn on the 16px pixel grid. Extension icon at 16px and 32px, favicon |
| `mark-inverse.svg`             | White tile. Colored backgrounds                                        |
| `mark-mono.svg`                | `currentColor`, no tile. One-color printing                            |
| `wordmark.svg`                 | Site header and docs on a light background                             |
| `wordmark-inverse.svg`         | The same on a dark background                                          |
| `pip-happy.svg`, `pip-sad.svg` | The mark with a face. For pip as a character, see Face                 |

`public/icon/*.png` is generated from `mark.svg` and `mark-small.svg`, and is what the manifest loads.

## Color

Ink `#141414` and white carry the mark. Green is only for the window: `#0B8F72` on light backgrounds, `#1FC39B` on ink. Do not color anything else green in the mark.

Stay away from purple, pink and orange, which belong to Instagram.

## Face

Pip has a face where it is a character: large, and part of what the page says. Examples are the home page, the 404 page, the welcome and goodbye pages, and the link preview image. It smiles, and it is sad only when something is missing or ends.

The logo has no face where it only names the product: the extension icon, the favicon, the store listing and the header of a page. At those sizes the eyes are about 2px wide.

## Geometry

Canvas 256. The window is 168×124 at (44, 30), radius 40. The body is 136×60 at (60, 166), 12 below the window. In `mark-small.svg` every edge sits on a multiple of 16, so it is sharp at 16px.

## Platform limits

From Meta's Instagram brand guidelines (read 2026-10-24):

- Using the Instagram glyph or gradient in this icon would make their brand the most prominent feature and imply endorsement. Both are named as prohibited.
- The word Instagram may only be used descriptively, as in "for Instagram".
- Do not abbreviate Instagram ("ig") or combine it with another brand or a generic term.

Consequences:

- Ship name: descriptive, for example "PiP for Instagram Calls". Not "Instagram PiP", not "ig-pip".
- Keep the package and repo name free of Instagram, and free of "ig" if it can be avoided.
- Never copy files from `IG_brand_asset_pack_2023.zip` into the extension.
- No permission request is needed for a browser extension. Permission only applies to broadcast, radio, out-of-home, and print larger than A4.

## Not done

- No trademark search.
