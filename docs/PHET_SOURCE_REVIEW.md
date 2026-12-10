# PhET source and integration review

Review date: 2026-12-09

## Licensing and integration decision

PhET states that downloadable standalone simulations are generally available under CC BY-NC 4.0, while use in commercial products requires a separate license. PhET source repositories have their own source licenses; source-derived distributions must retain the relevant notices and follow the repository license. The PhET source guidance describes GPL as the usual source license and requires modified simulations to be identified as modified. Check the specific repository and the exact simulation build before redistributing. This app does not copy source code from the repositories listed below.

The app includes the user-provided `public/sims/geometric-optics-basics_en.html` as a bundled standalone PhET build and labels it as PhET with a CC BY-NC 4.0 link. It is only an optional supplementary activity. The local HTML is a compiled distribution, so the license notice contained in that exact file should be kept with it. Do not use this bundled copy in a commercial product without PhET permission. It is loaded locally by the existing React wrapper; the app does not iframe a PhET website URL.

PhET simulations use the SceneryStack/Grunt build system rather than exporting React components. Their README quick starts require cloning a simulation plus shared dependencies (including Chipper and Perennial), installing dependencies in those repositories, then running `grunt dev-server`; an adapted standalone build is produced with `grunt --brands=adapted-from-phet`. This makes source-level integration into the current Vite/React app a distinct build and licensing task, not an ordinary React import. The current implementation instead uses independent SVG/React physics models for its primary lessons.

## Repositories inspected

| Simulation | Repository | Findings and integration decision |
|---|---|---|
| Bending Light | [phetsims/bending-light](https://github.com/phetsims/bending-light) | Repository has source, README, dependencies and GPL-3.0 LICENSE. SceneryStack build, not a React component. Do not copy into this app without completing GPL source-distribution obligations. |
| Geometric Optics | [phetsims/geometric-optics](https://github.com/phetsims/geometric-optics) | Source repository and model documentation inspected. Uses the shared PhET build. Not integrated. |
| Geometric Optics: Basics | [phetsims/geometric-optics-basics](https://github.com/phetsims/geometric-optics-basics) | README confirms shared-dependency SceneryStack build and has a repository LICENSE. Model doc describes a simplified model with a convex lens and flat mirror. The user-supplied standalone HTML is bundled as an optional supplementary activity under its CC BY-NC 4.0 notice; no repository source was copied. |
| Color Vision | [phetsims/color-vision](https://github.com/phetsims/color-vision) | Legacy repository is no longer maintained/public source is unavailable in PhET's current restructuring. Do not build source integration against it. |
| Circuit Construction Kit: DC | [phetsims/circuit-construction-kit-dc](https://github.com/phetsims/circuit-construction-kit-dc) | README says this repository is no longer maintained and is out of date; the current monorepo is not public. Historical repo uses the shared build. Not integrated. |
| Circuit Construction Kit: DC — Virtual Lab | [phetsims/circuit-construction-kit-dc-virtual-lab](https://github.com/phetsims/circuit-construction-kit-dc-virtual-lab) | Legacy repo follows the shared PhET build; no code copied. Needs a current per-release license/build audit before redistribution. |
| Ohm's Law | [phetsims/ohms-law](https://github.com/phetsims/ohms-law) | Repository identified in PhET source organization; source not integrated. Audit the exact current repository license before any redistribution. |
| Resistance in a Wire | [phetsims/resistance-in-a-wire](https://github.com/phetsims/resistance-in-a-wire) | Repository README says it is no longer maintained and source is out of date. Not integrated. |
| Magnets and Electromagnets | [phetsims/magnets-and-electromagnets](https://github.com/phetsims/magnets-and-electromagnets) | Repository identified; shared PhET build system. Not integrated. Audit exact release license before any redistribution. |
| Magnet and Compass | [phetsims/magnet-and-compass](https://github.com/phetsims/magnet-and-compass) | Model documentation says it is the Bar Magnet screen from Faraday's Electromagnetic Lab. Not a React component; no code copied. |
| Faraday's Electromagnetic Lab | [phetsims/faradays-electromagnetic-lab](https://github.com/phetsims/faradays-electromagnetic-lab) | Source and model/implementation documentation inspected; shared PhET build. Not integrated. |
| Generator | [phetsims/generator](https://github.com/phetsims/generator) | README lists a large shared dependency set and SceneryStack build. Not integrated. |

## Exact license and reuse status

- **Reused PhET artifact:** only the pre-existing, user-supplied `geometric-optics-basics_en.html`. The app metadata links CC BY-NC 4.0 and identifies PhET Interactive Simulations, University of Colorado Boulder. Preserve its embedded copyright/license notices. It is separate from the original eBuddy simulations.
- **Source repositories:** no PhET JavaScript/TypeScript source has been copied into the React application. The Bending Light source repository contains GPL-3.0 terms. For other repository source, the repository `LICENSE` and target release's notices must be checked directly before a source-derived distribution; the name of a repository is not a substitute for the exact license.
- **Third-party libraries/assets:** PhET's third-party license inventory lists resources by published simulation and must also be checked for the exact build before reuse. This app does not copy those assets.
- **Attribution:** current UI describes the standalone activity as a PhET simulation and links its CC BY-NC 4.0 license and source repository. It does not use the PhET logo or suggest endorsement.

## App-specific technical fit

PhET's current source repositories are built as complete simulations through their shared toolchain and expose browser HTML builds, not independent React modules with the app's proposed `initialize/start/pause/reset/dispose` interface. A maintainable direct integration would need an isolated build artifact and an adapter boundary, plus source/license compliance per sim. The bundled standalone HTML follows that isolated boundary. The core mirror, refraction, slab and lens lessons are independently implemented in React/SVG and use separately tested calculations. No PhET source code was used for these models.

This review records source/build suitability; it is not legal advice. Recheck repository terms, embedded notices, third-party media, and the exact release artifact before publishing or commercial deployment.
