# eBuddy Class 10 Science labs: chemistry, biology and environment

**Branch:** `anshul-class10-science` (stacked on `feature/class10-refraction-phet`)
**Report date:** 2026-12-19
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

## Biology rebuilt as games (Chapters 5–8)

Review feedback: the first biology labs looked like generated diagrams driven by buttons and sliders. All four biology labs were rebuilt as playable game levels on a shared kit, `frontend/src/components/class10_science/game/GameKit.jsx`. The kit provides:

- an illustrated scene;
- levels, goals and a 3-star score;
- feedback shown where the student acted;
- drag helpers that work with touch, mouse and keyboard;
- painted gradients and textures, and a microscope view.

Each level is played by direct manipulation and follows the NCERT activities and figures:

| Chapter | Levels | Examples of play |
|---|---|---|
| 5 Life Processes | 9 | Destarch a variegated plant and test it with iodine (Act. 5.1, 5.2); steer an Amoeba to engulf food; drag digestive juices onto food along the canal; keep a heart beating to keep the brain, muscles and gut supplied with oxygen; bag a plant (Act. 5.8); save glucose in a nephron. |
| 6 Control and Coordination | 9 (with sub-levels) | Link neurons from receptor to muscle; build the reflex arc before the flame reaches the hand; sort action cards onto brain parts; drop-test the brain with skull and fluid; touch the touch-me-not plant; move a lamp around a seedling; keep blood sugar in range with insulin. |
| 7 How do Organisms Reproduce? | 17 | Copy DNA before the enzyme passes; heat a pond of variants; pull dividing Amoebae apart; swipe to cut Planaria; feed Hydra until it buds; build a flower, fly the bee and grow the pollen tube; turn the menstrual-cycle dial; place each contraceptive where it acts. |
| 8 Heredity | 6 | Breed a beetle family tree; stamp the earlobe types in a class survey; emasculate, pollinate and bag a pea flower, then sow an F2 field (3 : 1); fill monohybrid and dihybrid Punnett squares; build T/t genes into a cell nucleus; drag X or Y sperm to an egg. |

`SimulationCheck` now imports its own stylesheet, so the quick check is styled in every lab. Tests: 182 pass (biology model and game-rule tests are included). Numbers such as speeds, damage percentages and rates are illustrative, and the scenes say so.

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
- `frontend/tests/<lab>.test.js`: 121 science tests

About 13,000 lines in total.

## Verification

| Check | Result |
|---|---|
| `npm test` | 152 tests pass: 121 new lab-model tests plus the existing physics, progress and curriculum tests. |
| Science checks | All lab equations balance (atoms and charge), indicator colours, pH of strong and weak acids, displacement only by a more reactive metal, valency and names of carbon compounds, Punnett ratios, energy at each trophic level and more. |
| Curriculum coverage | Every one of the 157 topics in the curriculum index resolves to a simulation. |
| `vite build` | Builds. The existing large-chunk warning comes from the 3D avatar. |
| Browser, desktop | Each topic recorded in headless Chrome at 1280 px while the recorder pressed the lab's buttons, sliders and menus (see Review videos). |
| Browser, phone | One topic per lab checked at 375 px. No horizontal page overflow after the formula-badge fix. |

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
