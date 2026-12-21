# eBuddy Class 10 Science labs: chemistry, biology and environment

**Branch:** `anshul-class10-science` (stacked on `feature/class10-refraction-phet`)
**Report date:** 2026-12-21
**Project:** eBuddy AI Tutor, NCERT Class 10 Science (Reprint 2026-27)

## Summary

The Physics Studio already covered Chapters 9–12. This work adds nine PhET-style interactive labs for the remaining chapters: chemistry (1–4), biology (5–8) and environment (13). Every one of the 157 topics in the NCERT curriculum index now opens an interactive simulation; the test suite checks this.

Each lab is one engine with a mode per topic. The student manipulates a drawn model: balancing coefficients, pouring acid, dropping a metal strip into a salt solution, building carbon chains, dragging food through the gut, firing a reflex arc, cutting a Planaria, crossing pea plants, or building a food chain. Every control changes the picture. Every mode ends with a Quick Check, and every lab supplies its own Experiment Mission (predict → change the model twice → explain).

Content follows the NCERT textbook: its activities, reactions, organisms, figures and terms. Numbers that NCERT does not give (rates, concentrations, timings) are marked as illustrative in the lab.

## Labs

| Ch. | Lab | Topics | What the student does |
|---|---|---|---|
| 1 | Chemical Reactions Lab | 12 | Balance 8 NCERT equations with coefficient steppers, atom-ball molecules and per-element balance scales. Run 10 reactions and watch atoms move from reactants to products, with a test-tube panel showing the activity result (heat, gas, precipitate, colour). Follow oxygen in redox reactions. Run the rusting tubes (Activity 3.14) and the rancid-chips bags over days. |
| 2 | Acids, Bases and Salts Lab | 16 | Drop 8 indicators into 10 solutions. React acids with metals (pop test), carbonates (lime water) and oxides. Titrate NaOH drop by drop with phenolphthalein. Pour strong or weak acid and watch pH, universal indicator and H⁺/OH⁻ dots. Test conductivity, pH in the mouth, stomach and soil, salt families, salt pH, the chlor-alkali cell and water of crystallisation. |
| 3 | Metals and Non-metals Lab | 20 | Test 12 samples (hammer, knife, wire, bulb, sound). Burn metals and test the oxides with litmus. React metals with cold water, hot water, steam and acid. Use a 5×5 displacement tray to build the reactivity series. Drag electrons to form NaCl, MgCl₂, Na₂O and MgO. Follow a metal from ore through extraction (by its reactivity), enrichment and electrolytic refining. Compare corrosion and seven ways to prevent it. |
| 4 | Carbon Compounds Lab | 16 | Share electron pairs to build H₂, O₂, N₂, H₂O, NH₃, CH₄ and CO₂. Build chains, branches and rings and change bond order; the name and formula update. Add functional groups, step through homologous series, and run combustion (air hole), oxidation, hydrogenation (nickel), chlorination (sunlight), ethanol and ethanoic acid reactions, and soap micelles in soft and hard water. |
| 5 | Life Processes Lab | 13 | Diffusion limits in a large body. Destarch and iodine-test a variegated leaf, with light, CO₂ and water as limiting factors. Feed Amoeba and Paramoecium. Drag food through the alimentary canal with each juice acting. Break down glucose by three pathways. Watch double circulation and blood pressure, xylem and phloem transport, a nephron making urine, and plant excretion. |
| 6 | Control and Coordination Lab | 9 | Fire neurons across a synapse. Race the reflex arc against thinking first. Light up brain regions for 11 actions. Test the skull, fluid and vertebral column. Fold a touch-sensitive leaf. Steer shoots and roots with light, gravity, water, chemicals and touch, with auxin shown. Run hormone loops: insulin and blood sugar, iodine and thyroxin, adrenaline, growth hormone. |
| 7 | Reproduction Lab | 17 | Copy DNA with errors and test variation in a warming pond. Time-lapses of fission, fragmentation, regeneration (click to cut a Planaria), budding, vegetative propagation and spore formation. Gamete chromosome counts (2n → n + n → 2n). A flower from pollination to fruit and germination. NCERT-level schematic human reproduction, the monthly cycle, and contraception methods. |
| 8 | Heredity Lab | 6 | Watch variation accumulate over asexual and sexual generations. Survey earlobes. Drag pollen to cross TT × tt, then grow up to 1000 F2 plants and watch the ratio approach 3 : 1. Run the RRyy × rrYY two-trait cross (9 : 3 : 3 : 1). Trace gene → enzyme → hormone → height. Fertilise eggs with X or Y sperm and watch girls and boys approach 1 : 1. |
| 13 | Our Environment Lab | 5 | Run a pond, garden or aquarium with and without decomposers. Build food chains, set the 1 % and 10 % energy rules, remove species from a food web, and follow pesticide build-up. Thin the ozone layer with CFCs. Sort and bury waste over days, and try reduce, reuse and recycle choices. |

### Optional PhET explorations

Four chapters also offer an official PhET HTML5 simulation through the existing "Explore in PhET" tab, loaded in an iframe with attribution (CC BY-NC 4.0, the same terms as the physics PhET activities):

- Ch 1: Balancing Chemical Equations
- Ch 2: pH Scale
- Ch 4: Build a Molecule
- Ch 8: Natural Selection

## All chapters rebuilt as realistic lessons (Chapters 1–13)

Review feedback (21 December 2026): the labs looked drawn and cartoon-like. The reference was a Class 9 skeletal-system lesson: a white page, step bars, real medical images, tap-to-zoom with a dashed ring, a caption with a green edge, sliders and dark buttons. Every lab in Chapters 1–13 now follows that style. The earlier game levels (`game/GameKit`) and the human-body level are removed.

**Shared kit.** `frontend/src/components/class10_science/lesson/LessonKit.jsx` provides:
- `Lesson` with step bars, Back/Next and image credits;
- `Prompt`, `Segments`, `Caption` (good, warn or bad), `Slider` and `Button`;
- `Picture`, a real image with zoom regions, a dashed ring, tappable parts and SVG overlays in image pixels;
- `Arrow`, `Label`, `useDrag` and `useTicker`.

**Lessons.** Each topic opens one lesson of 3–5 steps. Each step has a real image and an interaction on the picture: zoom, tap the parts, tap in order, drag to a target, a slider or a prediction. Every drag also works by tapping and from the keyboard. The topic's Quick Check follows the lesson.

**Images.** 296 images from Wikimedia Commons, in `assets/<lab>/` with a `credits.json` per folder. The lesson shows them under "Image credits".
- Licences: public domain, CC0, CC BY and CC BY-SA only.
- Each image is WebP, at most 1000 px wide and normally 150 KB or less. One image is 164 KB.
- About 19 MB in total. Images load only with their lab.
- Key sources: Blausen Medical (CC BY 3.0) for anatomy, Ben Mills (public domain) for molecule models, and Fairbanks (CC BY/BY-SA) for the Mendel pea paintings.

**Stand-ins.** Where no licensed photo existed, a lesson uses the closest real image and says so in the caption. Examples:
- a road safety mirror stands in for the back of a spoon;
- the iodine leaf is a recoloured photo, credited as simulated;
- indicator colours are recoloured copies of real flask photos;
- refining and electrolysis cells are drawn over photos of the real materials.

Overlays (bubbles, ions, rays, electron shells) are drawn on top of the photos.

## Studio changes

- `physics-studio/scienceLabs.js` registers the nine labs, their topics, PhET supplements and Experiment Missions. `SimulationRegistry.js` merges it in.
- `ExperimentQuest` uses a mission supplied by the lab when there is one, and falls back to the existing physics missions otherwise.
- The Experiment Mission counts any button, slider or menu inside the simulation as an exploration step, not only the physics control classes.
- Generic "Physics" labels in the simulation workspace now say "Science".
- Formula badges (`.optics-formula`) now wrap instead of running off narrow screens. This also affects the physics labs.
- The coverage test now requires every topic in all 13 chapters to resolve to a simulation, not only Chapters 9–12.

## Files added

Each lab has a component, a stylesheet with a lab prefix, a pure science model and a node test file.

- `frontend/src/components/class10_science/chemistry/`: `ReactionLab`, `AcidBaseLab`, `MetalsLab`, `CarbonLab`
- `frontend/src/components/class10_science/biology/`: `LifeProcessesLab`, `CoordinationLab`, `ReproductionLab`, `HeredityLab`
- `frontend/src/components/class10_science/environment/`: `EnvironmentLab`
- `frontend/src/components/class10_science/lesson/`: `LessonKit` (shared lesson kit)
- `frontend/src/components/class10_science/assets/<lab>/`: images and `credits.json`
- The physics labs (`physics/`) were rewritten on the same kit, keeping their calculation modules.
- `frontend/tests/<lab>.test.js`: science and lesson-coverage tests

## Verification

| Check | Result |
|---|---|
| `npm test` | 174 tests pass: lab-model tests, lesson coverage against the chapter files, and the existing physics, progress and curriculum tests. |
| Science checks | All lab equations balance (atoms and charge), indicator colours, pH of strong and weak acids, displacement only by a more reactive metal, valency and names of carbon compounds, Punnett ratios, energy at each trophic level and more. |
| Curriculum coverage | Every one of the 157 topics in the curriculum index resolves to a simulation. |
| `vite build` | Builds. The existing large-chunk warning comes from the 3D avatar. |
| Browser, all topics | A sweep opened all 157 topics in the app at 390 px. Every topic shows a lesson and a Quick Check, with no console errors and no horizontal overflow. |
| Browser, every step | Each step of each lesson was captured at 1280×1000 and 390×844, about 1,000 screenshots, kept outside the repository. |

### Review videos

One MP4 per topic was recorded from the running app in headless Chrome, with the simulation pinned full-screen. A script pressed the lab's own action buttons, sliders and menus in turn. The videos are kept outside the repository (`IITDh/review-videos/`) and are not committed.

## Known limits and NCERT notes

- **Illustrative numbers, labelled in the labs.** NCERT gives no values for these, so they are model values:
  - rust and rancidity rates;
  - pH of weak acids and salts (marked ≈);
  - reaction temperatures;
  - refining amounts;
  - nerve speed and reflex timing;
  - blood sugar and hormone levels;
  - heart and breathing rates;
  - transpiration;
  - urine volume (kept within NCERT's "a litre or two");
  - the monthly cycle days;
  - pesticide multipliers;
  - ozone percentages;
  - burial times.
- **Content that goes slightly beyond the chapter text:**
  - Some equations NCERT describes but does not write are included, balanced:
    - electrolysis of water;
    - Pb(NO₃)₂ + KI;
    - iron burning;
    - methane chlorination after the first step.
  - The temperature view of turtle eggs in the Heredity lab goes beyond NCERT's one-line mention. Remove it for strict NCERT scope.
- **Simplified pictures:**
  - muscle proteins are drawn as sliding filaments;
  - the male reproductive system is a front-view schematic;
  - the copper-T is drawn stopping sperm in the uterus;
  - the food-web links are plausible ones, not copied from Fig. 13.3;
  - the Fig. 13.1 forest predator is drawn as a tiger, as it appears in the figure.
- **Not yet verified by hand:**
  - touch dragging on a real phone;
  - reduced-motion end states in a browser;
  - screen-reader behaviour.
- **Shell limit:** the Studio's simulation area keeps its existing fixed-height scroll box on phones.
- **Review:** these labs were reviewed against the textbook by the authoring agents and by automated tests. A subject teacher should still review them before release.
