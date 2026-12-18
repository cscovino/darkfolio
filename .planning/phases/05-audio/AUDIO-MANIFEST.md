# AUDIO-MANIFEST — Phase 5 asset contract

The code↔asset contract: the **sound key is the filename** (snake_case, no extension, no
version suffix), the filename is the path you drop the pair at, and `src/game/scenes/GateScene.ts`
`preload()` loads both extensions per row. Nothing else names an audio file.

Every sound is a **pair** — `name.ogg` for the broad set, `name.mp3` for Safari/macOS (OGG
Vorbis is unsupported there). Both files live side by side in the same folder.

Folders: `public/assets/audio/ambient/` and `public/assets/audio/sfx/`
(served under the site base as `/darkfolio/assets/audio/…`).

**Budget (whole set ≈ 4 MB):** ambient loops ≤ 1.5 MB each, SFX one-shots ≤ 150 KB each —
inside the Phase 8 load locks (< 10 MB / < 5 s).

**Sources are restricted to three sites:** freesound.org, opengameart.org, tabletaopaudio.com.
The candidate column is search terms/URLs on those sites, not a pick — the picker is the user.

**How to fill:** drop the `.ogg` + `.mp3` pair at the exact `file` path, then write
`chosen: <url> — <license>` on that row. `public/assets/audio/CREDITS.md` is compiled
mechanically from the `chosen:` column (CC-BY is allowed; a CC0 / public-domain pick still
gets recorded so the credits file has a source per row).

**Missing files cost nothing but a console line.** With a folder empty the game boots, plays
and mutes silently; the dev console prints one `audio: missing <url>` per failed file. That is
the designed dev state until the files land.

## Ambient

Two layers, looped simultaneously, identical in every room, no ducking, no crossfade on room
change. Both must be seamless: if a loved file has an audible seam, mask it with a short
crossfade tail at source-prep rather than picking a second file.

| file | target duration | character | loopable | budget | candidate sources | license | chosen |
|------|-----------------|-----------|----------|--------|-------------------|---------|--------|
| `ambient/house_drone.[ogg,mp3]` | ≥ 20 s | Low sub-bass house drone — felt more than heard. Darkwood horror-ambient, not neutral empty-room air: no melody, no birds, no foliage, no reverb tail that pulses. | yes | ≤ 1.5 MB | `freesound.org/search/?q=sub+bass+drone+long` · `freesound.org/search/?q=horror+ambient+drone` · `opengameart.org/art-search-advanced?keys=dark+drone+loop` | CC-BY ok | https://freesound.org/s/320830/ — CC-BY 4.0 (Hybrid_V) |
| `ambient/wind.[ogg,mp3]` | ≥ 20 s | Wind through eaves and gaps, with only faint distant settling in it. The creaks are separate SFX rows — do not pick a file that already carries them. | yes | ≤ 1.5 MB | `freesound.org/search/?q=wind+outside+calm+loop` · `freesound.org/search/?q=wind+attic+house` · `tabletaopaudio.com` (ambience / wind) | CC-BY ok | https://freesound.org/s/612721/ — CC-BY 4.0 (klankbeeld) |

## SFX

One-shots fire through the same engine at the SFX bus level; `tv_static` is the only loopable
one (proximity ramp).

| file | target duration | character | loopable | budget | candidate sources | license | chosen |
|------|-----------------|-----------|----------|--------|-------------------|---------|--------|
| `sfx/footstep_hard.[ogg,mp3]` | ≤ 1.5 s | Single hard-soled step on bare board/stone. Dry, short, no scuff tail, no echo — it repeats ~2.5× a second. | no | ≤ 150 KB | `freesound.org/search/?q=footstep+wood+single` · `opengameart.org/art-search-advanced?keys=footstep` · `tabletaopaudio.com` (foley / footsteps) | CC-BY ok | https://freesound.org/s/421153/ — CC0 (GiocoSound) |
| `sfx/footstep_soft.[ogg,mp3]` | ≤ 1.5 s | The same step muffled by a rug: duller, less attack, same length so the cadence matches the hard variant. | no | ≤ 150 KB | `freesound.org/search/?q=footstep+carpet+muffled` · `opengameart.org/art-search-advanced?keys=footstep+carpet` · `tabletaopaudio.com` (foley / footsteps) | CC-BY ok | derived: low-pass + soft-attack from https://freesound.org/s/421153/ — CC0 (GiocoSound) |
| `sfx/door_creak.[ogg,mp3]` | ≤ 1.5 s | Short hinge creak at the push — one motion, no arrival thud, no full open-and-slam. | no | ≤ 150 KB | `freesound.org/search/?q=door+creak+hinge+short` · `opengameart.org/art-search-advanced?keys=door+creak` · `tabletaopaudio.com` (doors) | CC-BY ok | https://freesound.org/s/29695/ — CC-BY 4.0 (HerbertBoland) |
| `sfx/computer_boot.[ogg,mp3]` | ≈ 2 s | CRT waking: degauss thunk plus the static whine coming up. Fires exactly as the overlay panel slides up. | no | ≤ 150 KB | `freesound.org/search/?q=crt+monitor+power+on` · `freesound.org/search/?q=computer+boot+old` · `opengameart.org/art-search-advanced?keys=computer+boot` | CC-BY ok | https://freesound.org/s/693859/ — CC0 (Fission9) |
| `sfx/lamp_clack.[ogg,mp3]` | ≤ 1.5 s | One switch/toggle click. Same file for on and off; also reused as the proof-of-life click after un-mute. | no | ≤ 150 KB | `freesound.org/search/?q=light+switch+click` · `freesound.org/search/?q=toggle+switch+mechanical` · `tabletaopaudio.com` (UI / switches) | CC-BY ok | https://freesound.org/s/348225/ — CC0 (tbrook) |
| `sfx/phone_ring.[ogg,mp3]` | 2–3 s | One full ring burst of an old bakelite/rotary phone — the burst length is what sizes the attract-ring gap. Also fires on interaction start. | no | ≤ 150 KB | `freesound.org/search/?q=old+telephone+ring+single` · `opengameart.org/art-search-advanced?keys=telephone+ring` · `tabletaopaudio.com` (props / phone) | CC-BY ok | https://freesound.org/s/28353/ — CC-BY 3.0 (petaj), trimmed to one ring cycle |
| `sfx/tv_static.[ogg,mp3]` | ≥ 5 s | Static hiss bed of an untuned CRT — hissy, no program audio, no voices under it. Volume ramps with proximity. | yes | ≤ 1.5 MB* | `freesound.org/search/?q=tv+static+loop` · `freesound.org/search/?q=white+noise+tv` · `opengameart.org/art-search-advanced?keys=static+noise` | CC-BY ok | https://freesound.org/s/335203/ — CC0 (dotY21) |
| `sfx/type_blip.[ogg,mp3]` | ≤ 1.5 s | Very short soft tick for the dialog typewriter — quiet, pitched below the dialogue read, every few characters, not per char. | no | ≤ 150 KB | `freesound.org/search/?q=typewriter+key+soft` · `freesound.org/search/?q=text+blip+ui+short` · `tabletaopaudio.com` (UI / blips) | CC-BY ok | https://freesound.org/s/320571/ — CC0 (mlekoman), crossfade-looped, runs as typing loop |
| `sfx/creak_1.[ogg,mp3]` | ≤ 2 s | Distant house settling creak, variant A. Sparse (one every ~20–45 s), so it must read as "somewhere else in the house": no close-mic slap. | no | ≤ 150 KB | `freesound.org/search/?q=house+creak+distant` · `freesound.org/search/?q=wood+settle+creak` · `opengameart.org/art-search-advanced?keys=creak` | CC-BY ok | https://freesound.org/s/502511/ — CC0 (Rudmer_Rotteveel), distance-filtered |
| `sfx/creak_2.[ogg,mp3]` | ≤ 2 s | The same idea, clearly a different pitch/room — the two creak files cycle in order so repeats don't phase. | no | ≤ 150 KB | `freesound.org/search/?q=floorboard+creak+distant` · `freesound.org/search/?q=old+house+creaks` · `tabletaopaudio.com` (ambience / house) | CC-BY ok | https://freesound.org/s/502505/ — CC0 (Rudmer_Rotteveel), distance-filtered |

\* `tv_static` is loopable, so it keeps the ambient size cap rather than the 150 KB one-shot cap.
