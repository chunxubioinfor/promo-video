# Case study: launch films for commit-diorama

commit-diorama turns a GitHub contribution calendar into animated isometric SVG dioramas (cities and four-season islands). Its launch film took several rounds. The lessons generalise.

## Round 1 — a templated ad
A 30 s film: title card, the person's city rising, then the ten themes one after another at ~1.6 s each, an end card. An independent review called it mechanical and "a templated SaaS ad": fades to an empty background, uniform scene lengths, the best art revealed too slowly.
**Lesson:** a parade of assets is a catalogue, not a story.

## Round 2 — three concepts
Shared groundwork first: day → lot geometry for every theme (so a contribution square could fly onto its exact building lot), a real profile screenshot with the live animated asset overlaid, bundled fonts, QA scripts. Then three concepts in parallel: A cozy indie trailer, B editorial design film, C developer-first. The owner liked A and C, disliked B's oversized editorial typography.
- A's best moments: calendar squares arcing onto their lots while buildings rise; a city sinking into tiles that hop onto a floating island.
- C's best: an instantly understandable "your graph deserves better" opening and a seamless loop.
- First-pass weaknesses caught by the coordinator before delivery: a crude cloud wall used as a transition, thin strips in empty space, a static caption over five cuts.
**Lessons:** groundwork that links data to pictures unlocks the best transformations; review your own renders before the person sees them.

## Round 3 — cinematography
The remaining complaint was motion. Measuring the cameras showed the cause: velocity dropped to zero at nearly every keyframe, some moves snapped from 0 to 114–153 px/frame, every building rose in one uniform sweep. A continuous camera rig, subjects measured from the art, per-building springs, deterministic SMIL control and two text-free motion studies fixed the motion. 60 fps helped a little; shot planning helped a lot.
The developer cut improved clearly. But the cozy cut was rebuilt from scratch with the new system — and lost both moments the owner loved. Their verdict: "you lost some good parts… now it's just very boring."
**Lesson:** never rebuild liked moments to satisfy a general critique. Restore them byte-for-byte, prove it, and change only the weak parts.

## Round 4 — targeted fixes
The cozy cut went back to Round 2's base with only the disliked ending replaced (two variants offered; the owner picked one), world changes turned into soft growing waves, and a slower island split. The developer cut got the cozy cut's arcing-squares opening and, in an extra version, its city → island morph. Both were accepted.
**Lessons:** variants for disliked parts beat a third guess; good ideas transplant between concepts.

## Images
Rednote carousel attempts went: collage with overlapping cards (rejected: art hidden) → single-theme partial crops with a "flying pieces" cover (rejected: gimmicky, crops hide the worlds) → whole worlds, one per page (better, but strips left lots of sky) → whole worlds, two per page, and a cover that simply shows the contribution graph above the whole city (accepted).
**Lesson:** for images, show the real thing whole, keep text minimal, and let juxtaposition explain.
