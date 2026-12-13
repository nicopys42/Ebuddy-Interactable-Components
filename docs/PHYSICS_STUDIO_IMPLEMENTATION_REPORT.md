# eBuddy Physics Studio implementation report

**Branch:** `feature/class10-refraction-phet`  
**Report date:** 2026-12-13
**Project:** eBuddy AI Tutor, Class 10 Science

## Summary

The app now has a full-page Physics Studio layout using the existing React application and curriculum records. It adds chapter/topic navigation, a large simulation workspace, play/reset/zoom/fullscreen/measurement controls, learning tabs, local notes, a collapsible Oden teacher panel, and local progress/XP tracking. Simulations are lazy-loaded through a central registry. Each guided activity now also has a topic-aware Experiment Mission: predict, change settings twice, explain the result, earn XP and build a streak. Completion is saved per topic in browser storage.

## Implemented learning activities

| Area | Implemented activity | Scope and limits |
|---|---|---|
| Reflection | Reflection Explorer and Spherical Mirror Lab | Original ray geometry, mirror cases, formulas, ray toggles and challenge activities. |
| Refraction | Refraction Explorer plus PhET Bending Light | Snell's law, medium/index selection, direct ray dragging, live incidence/refraction angles, medium speed comparison, critical angle and total internal reflection. Students can switch to the original PhET Bending Light for open exploration. |
| Glass slab | Glass Slab Lab | Interactive incident angle, refractive index and thickness; calculates refraction, both face normals, emergence angle and lateral shift; includes a prediction check. |
| Lenses | Lens Image Lab plus PhET Geometric Optics | Convex/concave lens formula, Cartesian signs, image distance, magnification, nature, orientation, power, principal-ray construction and a prediction check. Students can switch to Geometric Optics for open exploration. The guided diagram is a paraxial teaching model, not a full optical ray tracer. |
| Human eye and colour | Vision & Colour Lab plus PhET Color Vision | Eye anatomy and accommodation, myopia/hypermetropia/presbyopia correction, Snell-calculated prism dispersion, a layered plane-parallel atmospheric refraction estimate with apparent-angle readout, Tyndall effect and wavelength-dependent scattering; includes understanding checks. A selectable PhET color-mixing activity extends exploration. Atmospheric and scattering models omit detailed weather, Earth curvature and particle-size distributions. |
| Electricity | Electricity Lab, Build a Circuit and PhET Circuit Construction Kit | Click-to-add/remove bulb, resistor, ammeter and voltmeter; open/close switch; voltage/current readings; Ohm's law V–I graph; material/length/area/temperature resistance experiment; per-branch series/parallel readings; Joule heating and consistent power calculations. The grid builder solves node voltages and branch currents and flags open circuits and wire shorts. A separate PhET experience offers hands-on component placement, wiring and meters. |
| Magnetism | Magnetism Lab plus PhET Magnets and Electromagnets | Current/distance-dependent straight-wire field, loop and solenoid equations, turns/core controls, current/field reversal, Fleming-rule force magnitude/direction, and a domestic wiring fault/fuse activity. A separate PhET experience allows students to build an electromagnet and observe a compass. The iron-core model is a simplified saturation curve, not a material-specific B–H curve. |
| Supplementary PhET | Geometric Optics: Basics | User-provided standalone HTML remains an optional supplementary simulation and is attributed in the UI. It is not source-integrated into React. |

Every topic record in Chapters 9–12 resolves to an interactive lab, with related curriculum topics sharing a focused activity. These four chapters contain the Physics topics covered by the brief; Chemistry, Biology and Environment chapters 1–8 and 13 are outside this Physics simulation set. The curriculum-to-registry test checks this coverage. The 24 learning experiences are represented by topic-specific modes and shared lab engines, not 24 independent codebases.

## Files added or modified

Key additions:

- `frontend/src/components/physics-studio/` — registry, workspace, tabs, sidebar, metadata and studio styles.
- `frontend/src/components/class10_science/physics/` — spherical mirror, refraction, slab, lens, vision, electricity and magnetism activities and calculations.
- `frontend/src/services/physics/` — electricity calculations.
- `frontend/src/services/physics/magnetismCalculations.js` — straight wire, loop, solenoid and conductor-force equations.
- `frontend/src/services/physics/dcNetworkSolver.js` and `dcNetworkSolver.test.js` — DC nodal solver with wire-short detection and series/parallel/open-network coverage.
- `frontend/src/services/physics/atmosphereCalculations.js` — illustrative layered-atmosphere refraction estimate.
- `frontend/src/components/class10_science/physics/CircuitNetworkLab.jsx` — student-operated circuit builder.
- `frontend/src/components/class10_science/physics/PhetSimulationFrame.jsx` — attributed, unmodified PhET web simulations with short observation prompts.
- `frontend/src/components/physics-studio/SimulationCheck.jsx` — prediction checks connected to progress and XP.
- `frontend/src/components/physics-studio/ExperimentQuest.jsx` — three-step, topic-aware prediction/exploration/explanation mission with streaks and one-time XP rewards.
- `frontend/src/services/progressService.js` and `frontend/src/services/notesService.js` — local persistence for progress and notes.
- `frontend/tests/core.test.js` — tests for optics, electricity and progress behavior.
- `docs/PHET_SOURCE_REVIEW.md` — source/build and licensing review notes.

The app shell, `StudyWorkspace`, `TopBar`, `TutorPanel`, avatar scene, Oden service, Chapter 9 record, and global styles were extended to connect these features while retaining existing curriculum and teacher behavior. The existing Chapter 1–13 curriculum data files and other mirror/quiz changes are included in the working changes.

## Oden and progress

Teacher action buttons send topic-specific prompts through the existing configured Oden service. The latest validated experiment state and last prediction/activity are included in its context. No backend implementation or API contract was present in this frontend repository, so live Oden behavior depends on `VITE_ODEN_TEACHER_URL` and the configured service contract.

Progress and notes use browser local storage. The workspace includes an explicit observation-recording action; it increments experiment attempts and learning time without marking an answer wrong or granting XP. XP comes from correct quiz/challenge activity.

## PhET source and licensing

No PhET repository source code was copied. The source review documents repositories, build characteristics, known repository status, the locally supplied standalone activity, and remaining per-release license checks. The local Geometric Optics: Basics file is labeled CC BY-NC 4.0 in the UI. Do not distribute it in a commercial product without the required PhET permission. Several legacy repositories are archived or no longer maintained, and the exact license of every candidate repository/release has not been fully audited; no source-derived release is claimed.

The online Bending Light, Color Vision, Circuit Construction Kit: DC and Magnets and Electromagnets activities load from PhET in iframes; their source files are not copied. The UI includes PhET's required human-readable attribution. PhET's current licensing page says its regular HTML simulations are CC BY-NC 4.0; a separate commercial license is required for commercial use.

See [PHET_SOURCE_REVIEW.md](./PHET_SOURCE_REVIEW.md) for the repository matrix and audit limitations.

## Validation

- `cd frontend && npm test` — passed.
- `cd frontend && npm run build` — passed.
- `git diff --check` — passed.
- DC solver tests cover series and parallel readings, open circuits and direct terminal shorts.
- A browser screenshot check was attempted, but the installed Chromium binary requires newer system glibc libraries than this environment provides.
- `npm run` shows no lint script in this frontend package.
- Vite reports the existing `AvatarScene` chunk at approximately 528 kB, above its 500 kB advisory threshold.
- No browser-based visual/responsive or live Oden integration run is recorded in this report.

## PR readiness

Changes are committed and pushed on `feature/class10-refraction-phet` to [nicopys42/Ebuddy-Interactable-Components](https://github.com/nicopys42/Ebuddy-Interactable-Components). Pull request [#2](https://github.com/nicopys42/Ebuddy-Interactable-Components/pull/2) targets `main`.
