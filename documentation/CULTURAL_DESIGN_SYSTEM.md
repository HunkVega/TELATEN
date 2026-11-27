# CULTURAL DESIGN SYSTEM — LIVING NUSANTARA

Status: **ART_DIRECTION_LOCKED_BEFORE_IMPLEMENTATION**  
Task: `SIAP-NDAN-LIVING-NUSANTARA-001`

## 1. Context brief

- Product: GEDOGAN, a static browser game about the Gedogan loom and Indonesian woven textiles.
- Primary job of the page: choose an island, understand its textile package, answer a short quiz, then weave using thread colors connected to that textile.
- Audience: Indonesian students and casual players on laptop, tablet, and phone.
- Success: player completes a weaving row, understands which island textile they are working with, and can trace asset credit.
- Constraints: no framework, no backend, no build step, no new dependency, minimal payload, offline-friendly static files.
- Prior weakness: assets had UNKNOWN license, the visual language was too clean/workshop-like, and the background did not feel alive or culturally layered.

## 2. Visual research references

1. **Indonesian woven textile geometry** — stripes, chevrons, diamonds, and repeated warp/weft rhythm are the primary visual grammar.
2. **Handmade paper and natural dye materials** — surface warmth comes from paper fiber, wood, indigo, turmeric, and red dye, not generic cream SaaS styling.
3. **Wayang kulit silhouettes** — used only as distant atmospheric silhouettes, never as decorative buttons.
4. **Traditional architecture** — Rumah Gadang and Rumah Lamin are used as geographically honest midground silhouettes.
5. **Verified open-source cartography** — Wikimedia blank/locator maps provide geographic traceability for each island.

Rejected: purple-blue gradient, generic cards, glassmorphism, emoji icons, decorative sacred symbols without provenance, Cinzel as a default classical serif, and Malay batik presented as Indonesian batik.

## 3. Art direction decision record

### Subject anchor

The first thing the page should feel is **a woven map coming to life**: threads enter, cross the archipelago, and settle into a textile frame around the island map.

### Palette

| Role | Token | Hex | Reason |
| --- | --- | --- | --- |
| Base ink | `--nusa-ink` | `#2F1B14` | Dark wood, readable against paper. |
| Surface | `--nusa-paper` | `#F3E7CF` | Handmade paper field, not generic white. |
| Deep dye | `--nusa-indigo` | `#173E5A` | Natural dye identity and high-contrast structure. |
| Warm dye | `--nusa-turmeric` | `#D89B2B` | Thread highlight and selected state. |
| Red dye | `--nusa-red` | `#9C2E2A` | Action and completion accent. |
| Leaf | `--nusa-leaf` | `#3F6B4A` | Supporting botanical and nature layer. |

Borders, shadows, and tints are derived from these hues. Pure black and pure white are avoided.

### Typography

- Display: `"Bahnschrift", "Segoe UI Semibold", "Trebuchet MS", sans-serif`, heavy weight, tight but not crushed tracking.
- Body: `"Segoe UI", "Trebuchet MS", sans-serif`, 1.05 line-height for headings and 1.55 for body.
- No external font files. This keeps payload low and avoids an unnecessary OFL asset workflow.
- Body copy remains under 80 characters per line where the layout permits.

### Layout concept

A full-bleed map stage sits inside a woven frame. The header floats above it with a scroll-aware fade. Island detail is a side sheet on desktop and a bottom sheet on mobile. Background silhouettes stay behind the content and never compete with controls.

```text
[ atmospheric paper + distant wayang + roof silhouettes ]

[ BUDAYA GO        PETA TENUN NUSANTARA        suara ]

[        chooser kain pulau                          ]
[   [ full Indonesia woven map: 8 island buttons ]   ]
[                                                    ]
[ pale footer: sumber aset + lisensi + batas simulasi ]

detail open:
[ back ] [ PULAU ]
[ fabric pattern ][ quiz + 6 thread swatches + start ]
```

Alignment rule: optical centre for the map, left alignment for reading content, consistent 24px rhythm for controls.

### Material and texture

- Paper: layered CSS gradients and a tiny inline SVG noise pattern.
- Wood: dark brown CSS treatment around the map frame and loom stage.
- Textile: original SVG pattern files per island, plus one verified CC0 Malay batik layer clearly labelled as Malay.
- Thread: CSS/SVG lines and small animated particles; no WebGL.

### Motion intent

The orchestrated moment is the first-load textile intro: atmosphere, wayang, threads, woven frame, then controls. It lasts under 1.5 seconds and can be skipped by interaction. Ambient motion after that is slow and quiet. Deliberately absent: bouncing cards, entrance animation on every section, decorative cursor trails, scroll-jacking, and random layer rearrangement.

### Principles

1. The map is an object, not a dashboard.
2. Every layer has a reason: atmosphere, geography, craft, or interaction.
3. Cultural sources are credited and provenance is stated; unknown provenance is not decorated into a false claim.
4. Motion explains where threads, attention, and progress are going.
5. Usability wins over spectacle: controls stay readable, keyboard reachable, and light on the CPU.

## 4. Reusable system responsibilities

| System | Responsibility |
| --- | --- |
| `CulturalBackgroundEngine` | Owns layer state, parallax values, intro stages, section atmosphere, and visibility-aware rAF loop. |
| `MotionSystem` | Central duration/easing profiles and reduced-motion decisions. |
| `InteractionFeedback` | Delegated hover/click/focus/completion feedback with ripple and sound events. |
| `SoundEngine` | Original WebAudio synthesis; no external audio file. |
| `CulturalAssetRegistry` | Maps asset IDs to local files, source URLs, license IDs, and attribution text. |
| Per-island modules | Each island owns its silhouette, textile SVG, ornament, palette, quiz, and credit IDs. |

## 5. Modular island contract

Each island module exports one complete island package:

```js
{
  id, label,
  assets: { silhouette, fabric, ornament },
  paletteId,
  quiz: [3 questions],
  creditIds: [ids from ASSET_LICENSES.json]
}
```

`src/data/islandCatalog.js` only aggregates these packages. The minigame stays global and identical for all islands.

## 6. Motion profiles

| Profile | Property | Duration | Easing | Use |
| --- | --- | --- | --- | --- |
| Intro atmosphere | opacity | 260ms | ease-out | paper and distant silhouettes |
| Thread enter | transform, opacity | 520ms | cubic-bezier(0.16,1,0.3,1) | first-load thread lines |
| Fabric reveal | clip-path or scaleY | 420ms | ease-out | textile panel reveal |
| Hover response | transform, opacity | 120ms | ease-out | island and buttons |
| Click ripple | transform, opacity | 420ms | ease-out | button feedback |
| Parallax | transform only | rAF-synced | linear to scroll/pointer | background layers |
| Completion | transform, opacity | 320ms | ease-out | quiz and row completion |

Reduced motion: no intro timeline, no parallax, no thread drift, no ripple; state changes remain instant and text remains visible.

## 7. Responsive and performance rules

- Mobile first for hit targets: all controls at least 44px.
- Decorative layers simplify below 700px: wayang and architecture reduce count, thread particles reduce to 3.
- `prefers-reduced-motion` disables rAF-driven motion entirely.
- Scroll and pointer listeners are passive; DOM writes happen once per animation frame.
- Only `transform` and `opacity` are animated continuously.
- No animated blur above 20px; no layout-property animation loops.
- Pause decorative animation when `document.hidden` is true.
- Island and fabric images are small SVG/WebP files under a strict payload budget.

## 8. Cultural provenance rules

- Wayang Naga is Javanese wayang-kulit style and is credited to Fandi Zuliyanto, CC BY-SA 4.0.
- Rumah Gadang is Minangkabau architecture from West Sumatra and credited to Gunarta (WMID), CC BY-SA 4.0.
- Rumah Lamin is Dayak architecture from East Kalimantan and credited to SendiLokawati based on Mas Rahman, CC BY 4.0.
- The Malay batik pattern is explicitly labelled Malay, not Indonesian, and is used only as a generic textile layer.
- Island map derivatives are credited with original source URL, creator where stated, license, and license URL.
- Original textile SVGs and WebAudio sounds are credited as project-generated, not historical artifacts or field recordings.

## 9. Locked decision

Proceed with the verified open-source asset set and project-generated SVG/WebAudio assets. Do not use the previous copied PNG assets in the live game after replacement. Do not delete the original user assets under the root `Assets/` directory.

---

## 15. Cultural Atlas 002 — calmer, coherent, immersive

Status: **ART_DIRECTION_LOCKED_BEFORE_REVISION_002**

### Problem being solved

The previous revision is technically functional but visually reads as a map dashboard with decorations. Measured evidence confirms inconsistent island geometry: catalog rectangles diverge from the reference alpha bounds by up to 57% for Bali and 49% for Maluku. Several live silhouettes also drift from the reference aspect ratio. The result is a scattered, uneven atlas.

### Subject anchor

A quiet, handcrafted atlas: the archipelago is drawn from one geographic source, held inside a woven frame, and surrounded by restrained cultural silhouettes. The map is the composition, not a card grid.

### Palette — calm study session

| Role | Token | Hex | Reason |
| --- | --- | --- | --- |
| Paper | `--atlas-paper` | `#EDE7DA` | Soft, low-glare handmade paper. |
| Ink | `--atlas-ink` | `#2E3B3A` | Calm dark green-grey text. |
| Indigo | `--atlas-indigo` | `#37586A` | Muted structural blue, not vivid. |
| Teal | `--atlas-teal` | `#4A6F68` | Selected and active state. |
| Gold | `--atlas-gold` | `#C0A465` | Woven highlight, used sparingly; AA against ink. |
| Clay | `--atlas-clay` | `#8E574B` | Muted red accent for action only; AA against paper. |
| Leaf | `--atlas-leaf` | `var(--atlas-teal)` | Botanical support folded into teal; no seventh primitive. |

Remove the bright mint/coral energy from the previous revision. Avoid saturated gradients, high-contrast decorative lines, and warm cream with terracotta as a generic pairing. The palette must stay readable for long learning sessions.

### Typography

- Display: `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif` for the main atlas heading and island titles.
- Body: `"Aptos", "Segoe UI", "Trebuchet MS", sans-serif`.
- Data: existing monospace only for tiny metadata, not headings.
- No external font download.

### Layout concept

```text
[ compact header: brand | sound | help ]

[ quiet title block, not a huge hero ]

[ woven frame around one geographically coherent map ]
[ islands share one scale and one visual language ]
[ hover/focus label is contextual, not a permanent card ]

[ detail sheet slides beside the map, map stays visible ]
```

Alignment: optical centre for the map, left alignment for reading, generous whitespace, no floating disconnected cards.

### Map asset rule

Use Natural Earth 1:10m public-domain land/coastline data as the single source. Derive eight separate modular silhouettes plus one full Indonesia backdrop from the same projection. Do not mix Wikimedia locator maps with blank maps in one set. Reference `Assets/pulau` only for the modular folder concept and aspect sanity, never as live asset.

### Motion rule

Keep movement quiet: slow atmospheric drift, gentle island elevation on hover, short focus transition, and a modest zoom around the selected island. No aggressive pulsing, no decorative bouncing, no constant diagonal motion.

### Cultural layer rule

Wayang and Rumah Gadang remain distant silhouettes with low opacity. Batik Sekalianan is used only as a narrow woven border texture and must remain labelled Malay. Small botanical forms, if added, must be original SVG and not claimed as historical motifs.

---

## 16. Cultural Atlas 002 — implemented adjustment

Status: **IMPLEMENTED_WITH_LIMITATIONS**

- The §15 art direction was executed in `index.html`, `styles.css`, `uiManager.js`, `culturalBackground.js`, and `interactionFeedback.js`. Core mechanics, island modules, quiz data, palettes, `TOOL_ZONES`, storage keys, routing, and exports were not changed.
- Gold/clay were adjusted to `#C0A465` / `#8E574B` for AA contrast. `--atlas-leaf` is an alias of `--atlas-teal`; no primitive colour was added.
- Island hit priority is based on geographic bounding-box area: the smallest island receives the highest base `z-index`; the active island receives a temporary `z-index: 50`. This keeps Bali reachable while the full map remains one projection.
- A quiz revealed after two misses remains retryable: the verified option is marked with `data-state="hint"` and stays clickable until `correct === true`. This avoids a soft-lock while preserving `isQuizPassed(quiz)`.
- The desktop detail grid starts at 960px so the sheet does not cover the map at 1024×768. Below 960px the existing bottom sheet remains.
- `Assets/pulau/*.png` was inspected with image tooling and hash-verified against `ASSET_MANIFEST.md`, but licence/creator status is UNKNOWN; those files are not live assets. The live map keeps the modular Natural Earth public-domain SVG set.
- Rendered evidence: `C:\Users\COLORFUL\AppData\Local\Temp\opencode\atlas-002-qa\report.json` and 19 screenshots. Final automated browser checks: 36 PASS, 1 WARN, 0 FAIL; remaining WARN is pixel-rectangle overlap, mitigated by smallest-area hit priority. Aesthetic quality still requires human visual sign-off.
