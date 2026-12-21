import React, { useMemo, useState } from 'react';
import './ReproductionLab.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';
import { Lesson, Prompt, Segments, Caption, Slider, Button, Row, Picture, Arrow, Label, useTicker, useDrag } from '../lesson/LessonKit.jsx';
import {
  makeRng, makeStrand, copyStrand, countDifferences, copyOutcome, makeBacteria, surviveHeat, addCut, regenerationPieces,
  sporeGerminates, TISSUE_CULTURE_STEPS, gameteChromosomes, zygoteChromosomes, chromosomesAfterGenerations, pollinationKind,
  MALE_PARTS, MALE_SPERM_PATH, FEMALE_PARTS, EGG_PATH, SPERM_PATH_FEMALE, cycleState, CONTRACEPTIVES, contraceptive, methodActsAt,
  bodyGrowthRate, reproductiveMaturity, PUBERTY_CHANGES, STDS, AFTER_FERTILISATION, FLOWER_PARTS, SEED_PARTS,
} from './reproductionModel.js';
import credits from '../assets/reproduction/credits.json';
import amoeba2Img from '../assets/reproduction/amoeba2.webp';
import yeastImg from '../assets/reproduction/yeast.webp';
import planariaImg from '../assets/reproduction/planaria.webp';
import flowerDiagramImg from '../assets/reproduction/flower-diagram.webp';
import cycleImg from '../assets/reproduction/cycle.webp';
import ecoliImg from '../assets/reproduction/ecoli.webp';
import dnaImg from '../assets/reproduction/dna.webp';
import spermEggImg from '../assets/reproduction/sperm-egg.webp';
import femaleBlausenImg from '../assets/reproduction/female-blausen.webp';
import rhizopus2Img from '../assets/reproduction/rhizopus2.webp';
import breadImg from '../assets/reproduction/bread.webp';
import bread2Img from '../assets/reproduction/bread2.webp';
import beeImg from '../assets/reproduction/bee.webp';
import endocrineImg from '../assets/reproduction/endocrine.webp';
import meiosisImg from '../assets/reproduction/meiosis.webp';
import spirogyra2Img from '../assets/reproduction/spirogyra2.webp';
import maleImg from '../assets/reproduction/male.webp';
import bryophyllumImg from '../assets/reproduction/bryophyllum.webp';
import fissionImg from '../assets/reproduction/fission.webp';
import placentaImg from '../assets/reproduction/placenta.webp';
import hibiscusImg from '../assets/reproduction/hibiscus.webp';
import potatoImg from '../assets/reproduction/potato.webp';
import hydra2Img from '../assets/reproduction/hydra2.webp';
import moneyplantImg from '../assets/reproduction/moneyplant.webp';
import tissue2Img from '../assets/reproduction/tissue2.webp';
import plasmo1Img from '../assets/reproduction/plasmo1.webp';

const CHAPTER = 'Chapter 7 · How do Organisms Reproduce?';

const IMG = {
  amoeba2: { src: amoeba2Img, w: 1000, h: 666, file: 'amoeba2.webp', alt: "Amoeba proteus moving, showing its nucleus, contractile vacuole and food vacuoles" },
  yeast: { src: yeastImg, w: 1000, h: 1000, file: 'yeast.webp', alt: "Yeast cells under a microscope; two cells carry small buds" },
  planaria: { src: planariaImg, w: 978, h: 812, file: 'planaria.webp', alt: "A Planaria flatworm with two eyespots at its head end" },
  flower: { src: flowerDiagramImg, w: 1000, h: 578, file: 'flower-diagram.webp', alt: "Labelled diagram of a mature flower showing sepals, petals, stamens and pistil" },
  cycle: { src: cycleImg, w: 1000, h: 978, file: 'cycle.webp', alt: "Diagram of the monthly cycle: ovary releasing an egg and the uterus lining over 28 days" },
  ecoli: { src: ecoliImg, w: 1000, h: 840, file: 'ecoli.webp', alt: "Rod-shaped bacteria under an electron microscope" },
  dna: { src: dnaImg, w: 1000, h: 992, file: 'dna.webp', alt: "Model of the DNA double helix with base pairs T-A and C-G" },
  spermEgg: { src: spermEggImg, w: 391, h: 266, file: 'sperm-egg.webp', alt: "A sperm cell reaching the surface of an egg cell, electron micrograph" },
  female: { src: femaleBlausenImg, w: 1000, h: 1000, file: 'female-blausen.webp', alt: "Medical illustration of the female reproductive system, front view" },
  rhizopus: { src: rhizopus2Img, w: 820, h: 820, file: 'rhizopus2.webp', alt: "Rhizopus bread mould under a microscope: a sporangium on a stalk above thread-like hyphae" },
  bread: { src: breadImg, w: 1000, h: 750, file: 'bread.webp', alt: "A bread roll covered with patches of mould" },
  breadSem: { src: bread2Img, w: 1000, h: 750, file: 'bread2.webp', alt: "Electron micrograph of mould threads growing on bread" },
  bee: { src: beeImg, w: 1000, h: 790, file: 'bee.webp', alt: "A honey bee feeding on a purple flower, with pollen on its legs" },
  endocrine: { src: endocrineImg, w: 1000, h: 986, file: 'endocrine.webp', alt: "Diagram of the human endocrine glands, including ovaries and testes" },
  meiosis: { src: meiosisImg, w: 1000, h: 628, file: 'meiosis.webp', alt: "Diagram of meiosis: one cell with two pairs of chromosomes gives four cells with one of each pair" },
  spirogyra: { src: spirogyra2Img, w: 1000, h: 664, file: 'spirogyra2.webp', alt: "Spirogyra filaments under a microscope, rows of cells with spiral chloroplasts" },
  male: { src: maleImg, w: 1000, h: 504, file: 'male.webp', alt: "Labelled diagram of the male reproductive system, side view" },
  bryophyllum: { src: bryophyllumImg, w: 1000, h: 562, file: 'bryophyllum.webp', alt: "Bryophyllum leaf with small plantlets growing from the notches on its margin" },
  fission: { src: fissionImg, w: 225, h: 460, file: 'fission.webp', alt: "Diagram of binary fission: DNA copied, copies move apart, the cell splits into two" },
  placenta: { src: placentaImg, w: 1000, h: 1032, file: 'placenta.webp', alt: "Diagram of a foetus in the uterus, joined to the placenta by blood vessels" },
  hibiscus: { src: hibiscusImg, w: 1000, h: 750, file: 'hibiscus.webp', alt: "Hibiscus flower showing its long column with yellow anthers and the stigma at the tip" },
  potato: { src: potatoImg, w: 1000, h: 750, file: 'potato.webp', alt: "A potato with shoots sprouting from its eyes" },
  hydra: { src: hydra2Img, w: 1000, h: 740, file: 'hydra2.webp', alt: "Stained Hydra under a microscope, with tentacles and a bud near its base" },
  moneyplant: { src: moneyplantImg, w: 1000, h: 664, file: 'moneyplant.webp', alt: "Money-plant leaves on a climbing stem" },
  tissue: { src: tissue2Img, w: 1000, h: 750, file: 'tissue2.webp', alt: "Tiny plantlets growing in a jar of tissue culture medium" },
  plasmodium: { src: plasmo1Img, w: 710, h: 476, file: 'plasmo1.webp', alt: "Blood smear: two malarial parasites (Plasmodium, dark purple) among red blood cells" },
};

/* ---------------- Picture data (coordinates in each image's own pixels) ---------------- */

const BREAD_ZOOM = [
  { id: 'patch', label: 'Mould patch', zoom: { x: 380, y: 220, w: 360, h: 270 }, ring: { cx: 560, cy: 330, rx: 150, ry: 100 }, term: 'Bread mould', text: 'The fluffy patches are made of thin threads of the mould, growing on the moist bread.' },
  { id: 'edge', label: 'Spreading', zoom: { x: 560, y: 120, w: 300, h: 300 }, ring: { cx: 720, cy: 250, rx: 110, ry: 100 }, term: 'Spreading', text: 'The mould spreads over the bread from a few starting points. Each patch began from a single tiny spore.' },
];

const PLANARIA_CUT = { line: { a: { x: 850, y: 660 }, b: { x: 150, y: 130 } }, width: 280, slots: [0.25, 0.5, 0.75] };

const HYDRA_PARTS = [
  { id: 'tentacles', label: 'Tentacles', x: 600, y: 232, w: 210, h: 110, text: 'Thin tentacles around the mouth catch food.' },
  { id: 'mouth', label: 'Mouth end', x: 650, y: 360, w: 70, h: 70, text: 'The mouth is at this end, surrounded by the tentacles.' },
  { id: 'body', label: 'Body', x: 380, y: 360, w: 200, h: 150, text: 'A tube-shaped body made of many cells.' },
  { id: 'bud', label: 'Bud', x: 238, y: 288, w: 98, h: 112, text: 'An outgrowth from the body wall. It grows by repeated cell division at one specific site.' },
  { id: 'base', label: 'Base', x: 215, y: 420, w: 100, h: 130, text: 'Hydra sticks to water plants with its base.' },
];

const HYDRA_STAGES = { id: 'detach', title: 'The bud grows up', kind: 'choice', kicker: 'Predict', img: IMG.hydra, prompt: 'The bud keeps growing. What happens when it is fully mature?',
  choices: [{ value: 'detach', label: 'It detaches and lives on its own' }, { value: 'stay', label: 'It stays joined for ever', why: 'The bud becomes a tiny individual and does not stay on the parent.' }, { value: 'shrink', label: 'It shrinks back into the parent', why: 'The bud keeps growing by repeated cell division.' }],
  answer: 'detach', reveal: { zoom: { x: 160, y: 240, w: 260, h: 220 }, ring: { cx: 286, cy: 342, rx: 58, ry: 64 } },
  intro: { term: 'Regenerative cells', text: 'Hydra uses regenerative cells for reproduction by budding.' }, result: { term: 'A new individual', text: 'Buds develop into tiny individuals. When fully mature, they detach from the parent body and become new independent individuals.' } };

const FEMALE_ZOOM = { x: 530, y: 270, w: 400, h: 400 };
const FEMALE_ORDER = {
  ovary: { id: 'ovary', label: 'Ovary', x: 548, y: 325, w: 52, h: 80, at: { x: 574, y: 362 }, note: 'The ovary releases an egg.' },
  oviduct: { id: 'oviduct', label: 'Oviduct', x: 602, y: 300, w: 50, h: 108, at: { x: 628, y: 380 }, note: 'The thin oviduct (fallopian tube) carries the egg. Sperms may meet it here.' },
  uterus: { id: 'uterus', label: 'Uterus', x: 655, y: 380, w: 110, h: 78, at: { x: 708, y: 425 }, note: 'The uterus is an elastic, bag-like organ.' },
  cervix: { id: 'cervix', label: 'Cervix', x: 700, y: 470, w: 55, h: 45, at: { x: 724, y: 494 }, note: 'The uterus opens into the vagina through the cervix.' },
  vagina: { id: 'vagina', label: 'Vagina', x: 688, y: 520, w: 70, h: 110, at: { x: 722, y: 575 }, note: 'Sperms enter through the vagina.' },
};
const FEMALE_TAP = Object.values(FEMALE_ORDER).map((p) => ({ ...p, term: FEMALE_PARTS[p.id]?.label || p.label, text: FEMALE_PARTS[p.id]?.note || p.note }));

const SPORE_STEPS = [
  { id: 'threads', title: 'Threads on the bread', kind: 'zoom', kicker: 'Explore', img: IMG.breadSem, prompt: 'Mould on bread under an electron microscope. Tap to zoom in.', parts: [
    { id: 'all', label: 'Bread surface', term: 'Mould on bread', text: 'Thin threads grow over and into the moist bread.' },
    { id: 'hypha', label: 'One thread', zoom: { x: 400, y: 100, w: 220, h: 260 }, ring: { cx: 490, cy: 230, rx: 55, ry: 115 }, term: 'Hyphae', text: 'The thread-like structures are the hyphae of the bread mould. They are not reproductive parts.' },
  ] },
  { id: 'parts', title: 'Blob on a stick', kind: 'tap', kicker: 'Explore', img: IMG.rhizopus, prompt: 'Rhizopus under a microscope. Tap each part.', parts: [
    { id: 'sporangium', label: 'Sporangium', x: 405, y: 215, w: 85, h: 65, text: 'The blob is a sporangium. It contains cells called spores.' },
    { id: 'stalk', label: 'Stalk', x: 425, y: 300, w: 45, h: 280, text: 'The stalk holds the sporangium up in the air.' },
    { id: 'hyphae', label: 'Hyphae', x: 290, y: 600, w: 170, h: 90, text: 'Thread-like hyphae spread through the food. They are not reproductive parts.' },
  ], intro: { term: 'Rhizopus', text: 'Bread mould is a simple multi-cellular organism with specific reproductive parts.' }, done: { term: 'Reproductive part', text: 'Only the tiny blob-on-a-stick, the sporangium, is involved in reproduction.' } },
  { id: 'spores', title: 'Spores spread and grow', kind: 'spores', img: IMG.rhizopus, ring: { cx: 447, cy: 246, rx: 52, ry: 40 },
    spores: [[-150, -90], [-90, -150], [0, -170], [90, -150], [160, -90], [190, 0], [-190, 10], [-130, 90], [140, 110], [60, -110], [-50, -100], [230, -60]] },
];

const SPIRO_ZOOM = [
  { id: 'all', label: 'Filaments', term: 'Spirogyra', text: 'Dark green filaments from a pond. Each filament is a row of cells joined end to end.' },
  { id: 'cell', label: 'One cell', zoom: { x: 320, y: 100, w: 260, h: 170 }, ring: { cx: 447, cy: 178, rx: 125, ry: 60 }, term: 'One cell', text: 'Each cell has a green ribbon-shaped chloroplast. All the cells look alike; there are no separate tissues.' },
  { id: 'wall', label: 'Cell wall', zoom: { x: 490, y: 55, w: 150, h: 140 }, ring: { cx: 565, cy: 125, rx: 28, ry: 48 }, term: 'Cross wall', text: 'A thin wall separates neighbouring cells. The filament can break here.' },
];
const SPIRO_CUT = { line: { a: { x: -140, y: 422 }, b: { x: 1035, y: -78 } }, width: 130, slots: [0.2, 0.4, 0.6, 0.8] };

const MALE_GEOM = {
  testis: { x: 352, y: 340, w: 88, h: 80, at: { x: 395, y: 380 } },
  scrotum: { x: 345, y: 418, w: 110, h: 26, at: { x: 400, y: 428 } },
  vas: { x: 362, y: 140, w: 32, h: 160, at: { x: 378, y: 210 } },
  vesicle: { x: 553, y: 152, w: 46, h: 46, at: { x: 575, y: 176 } },
  prostate: { x: 490, y: 200, w: 60, h: 48, at: { x: 520, y: 224 } },
  bladder: { x: 420, y: 108, w: 130, h: 64, at: { x: 485, y: 140 } },
  urethra: { x: 400, y: 268, w: 80, h: 32, at: { x: 440, y: 284 } },
  penis: { x: 268, y: 330, w: 62, h: 80, at: { x: 298, y: 380 } },
};
const MALE_TAP = Object.entries(MALE_GEOM).map(([id, g]) => ({ id, ...g, label: MALE_PARTS[id].label, text: MALE_PARTS[id].note }));
const MALE_ORDER_NOTES = {
  testis: 'Sperms are formed in the testis.', vas: 'Sperms are carried up through the vas deferens.', vesicle: 'The seminal vesicle adds fluid that nourishes the sperms.',
  prostate: 'The prostate adds its secretion. The fluid makes transport easier.', urethra: 'The urethra is the common passage for sperms and urine.', penis: 'Sperms leave the body through the penis.',
};

const MALE_STEPS = [
  { id: 'parts', title: 'Organs of the system', kind: 'tap', kicker: 'Explore', img: IMG.male, prompt: 'Tap each organ named in your textbook.', parts: MALE_TAP,
    intro: { term: 'Male reproductive system', text: 'Some parts produce the germ-cells. Other parts deliver them to the site of fertilisation.' }, done: { term: 'All organs found', text: 'Testes make sperms; the ducts and glands deliver them in a fluid.' } },
  { id: 'path', title: 'Path of the sperms', kind: 'order', kicker: 'Try', img: IMG.male, color: '#287fd1', marker: 18, prompt: 'Tap the organs in the order sperms pass through them. Start where they are made.',
    order: MALE_SPERM_PATH.map((id) => ({ id, ...MALE_GEOM[id], label: MALE_PARTS[id].label, note: MALE_ORDER_NOTES[id] })),
    intro: { term: 'Start', text: 'The formation of sperms takes place in the testes.' }, done: { term: 'Delivered', text: 'Testis → vas deferens → (seminal vesicle and prostate add fluid) → urethra → penis.' } },
  { id: 'cool', title: 'Why outside the abdomen?', kind: 'choice', kicker: 'Think', img: IMG.male, prompt: 'The testes lie in the scrotum, outside the abdominal cavity. Why?',
    choices: [{ value: 'cool', label: 'Sperm formation needs a lower temperature' }, { value: 'space', label: 'There is no space inside', why: 'Space is not the reason given. Temperature is.' }, { value: 'urine', label: 'To store urine', why: 'Urine is stored in the urinary bladder.' }],
    answer: 'cool', reveal: { zoom: { x: 300, y: 300, w: 220, h: 170 }, ring: { cx: 397, cy: 385, rx: 60, ry: 55 } },
    intro: { term: 'Testes', text: 'They also secrete the hormone testosterone.' }, result: { term: 'Cooler place', text: 'Sperm formation requires a lower temperature than the normal body temperature. Testosterone also brings about the changes seen in boys at puberty.' } },
  { id: 'glands', title: 'What do the glands add?', kind: 'choice', kicker: 'Think', img: IMG.male, prompt: 'What do the seminal vesicles and the prostate gland do?',
    choices: [{ value: 'fluid', label: 'Add a fluid that carries and nourishes sperms' }, { value: 'make', label: 'Make the sperms', why: 'Sperms are made in the testes.' }, { value: 'urine', label: 'Make urine', why: 'Urine is made by the kidneys and stored in the bladder.' }],
    answer: 'fluid', reveal: { zoom: { x: 450, y: 130, w: 200, h: 150 }, ring: { cx: 548, cy: 200, rx: 70, ry: 55 } },
    intro: { term: 'Glands', text: 'They lie along the path of the vas deferens.' }, result: { term: 'Seminal fluid', text: 'Their secretions put sperms in a fluid that makes transport easier and provides nutrition. Sperms are tiny, with genetic material and a long tail.' } },
];


const MEIOSIS_STEP = { id: 'meiosis', title: 'Meiosis halves the chromosomes', kind: 'stages', img: IMG.meiosis, label: 'Meiosis', left: 'Body cell', right: 'Germ-cells',
  prompt: 'Move the slider through meiosis. Count the chromosomes in each cell.', stages: [
    { label: 'Body cell', ring: { cx: 125, cy: 340, rx: 128, ry: 128 }, term: 'Body cell: 4 chromosomes', text: 'This cell has two pairs of chromosomes. One of each pair (red) came from one parent, the other (blue) from the other parent.' },
    { label: 'DNA copied', ring: { cx: 425, cy: 352, rx: 132, ry: 132 }, term: 'DNA copied', text: 'Each chromosome is copied. The two chromosomes of each pair line up together.' },
    { label: 'First division', ring: { cx: 695, cy: 340, rx: 100, ry: 175 }, term: 'Pairs separate', text: 'The cell divides. Each new cell gets one chromosome of each pair.' },
    { label: 'Germ-cells', ring: { cx: 915, cy: 350, rx: 82, ry: 290 }, term: 'Germ-cells: 2 chromosomes', text: 'After the second division there are four germ-cells. Each has half the number of chromosomes: one of each pair.' },
    { label: 'Whole process', term: 'Meiosis', text: 'Germ-cells carry half the chromosomes and half the DNA of body cells. When two germ-cells fuse, the full number is re-established.' },
  ] };
const MEIOSIS_BOX = { x: 20, y: 10, w: 440 };

const FLOWER_TAP = [
  { id: 'sepal', x: 392, y: 355, w: 45, h: 55 }, { id: 'petal', x: 350, y: 250, w: 85, h: 70 },
  { id: 'anther', x: 433, y: 188, w: 46, h: 46 }, { id: 'filament', x: 428, y: 236, w: 30, h: 60 },
  { id: 'stigma', x: 503, y: 176, w: 40, h: 36 }, { id: 'style', x: 497, y: 214, w: 28, h: 62 },
  { id: 'ovary', x: 445, y: 288, w: 88, h: 92 }, { id: 'ovule', x: 40, y: 120, w: 130, h: 130 },
].map((p) => ({ ...p, label: FLOWER_PARTS[p.id].label, text: FLOWER_PARTS[p.id].note }));

const FLOWER_STEPS = [
  { id: 'parts', title: 'Parts of a flower', kind: 'tap', kicker: 'Explore', img: IMG.flower, prompt: 'Tap each part of the flower.', parts: FLOWER_TAP,
    intro: { term: 'Longitudinal section', text: 'Stamens and pistil are the reproductive parts. They contain the germ-cells.' },
    done: { term: 'Bisexual flower', text: 'This flower has both stamens and a pistil, like Hibiscus and mustard. Papaya and watermelon flowers are unisexual.' } },
  { id: 'pollinate', title: 'Pollination', kind: 'pollen', img: IMG.hibiscus, anther: { x: 700, y: 548 }, anther2: { x: 120, y: 130 }, fromNote: { x: 480, y: 70 },
    stigma: { x: 790, y: 588, r: 68 } },
  { id: 'agents', title: 'Who carries pollen?', kind: 'choice', kicker: 'Observe', img: IMG.bee, prompt: 'This honey bee is feeding on a flower. Look at its legs. What is it doing for the plant?',
    choices: [{ value: 'carry', label: 'Carrying pollen to other flowers' }, { value: 'eat', label: 'Eating the ovules', why: 'Bees feed on nectar and pollen. The ovules are hidden inside the ovary.' }, { value: 'nothing', label: 'Nothing useful', why: 'Look at the yellow pollen stuck to its legs and body.' }],
    answer: 'carry', reveal: { zoom: { x: 300, y: 380, w: 300, h: 260 }, ring: { cx: 385, cy: 535, rx: 60, ry: 60 } },
    intro: { term: 'Agents of pollination', text: 'Pollen is transferred from one flower to another by wind, water or animals.' }, result: { term: 'Cross-pollination', text: 'Yellow pollen sticks to the bee. When it visits the next flower, some pollen reaches that stigma.' } },
  { id: 'tube', title: 'Pollen tube and fertilisation', kind: 'tube', img: IMG.flower, zoom: { x: 410, y: 160, w: 200, h: 230 },
    path: [[522, 186], [519, 210], [514, 240], [508, 268], [500, 296], [493, 322], [488, 338]] },
  { id: 'after', title: 'After fertilisation', kind: 'tap', kicker: 'Think', img: IMG.flower, prompt: 'Tap a part to see what happens to it after fertilisation.', marks: true, parts: [
    { id: 'ovule', label: 'Ovule', x: 40, y: 120, w: 130, h: 130, term: 'Ovule → seed', text: 'The zygote divides to form an embryo. The ovule develops a tough coat and becomes a seed.' },
    { id: 'ovary', label: 'Ovary', x: 445, y: 288, w: 88, h: 92, term: 'Ovary → fruit', text: 'The ovary grows rapidly and ripens to form a fruit.' },
    { id: 'petal', label: 'Petals and sepals', x: 350, y: 250, w: 85, h: 70, term: 'Petals and sepals', text: `They ${AFTER_FERTILISATION.petal}.` },
    { id: 'stamen', label: 'Stamens', x: 433, y: 188, w: 46, h: 46, term: 'Stamens', text: `They ${AFTER_FERTILISATION.stamen}.` },
    { id: 'stigma', label: 'Style and stigma', x: 503, y: 176, w: 40, h: 36, term: 'Style and stigma', text: `They ${AFTER_FERTILISATION.style}.` },
  ], intro: { term: 'Fertilisation done', text: 'The zygote is now inside the ovule.' }, done: { term: 'Seed and germination', text: 'The seed holds the future plant (embryo). Under the right conditions it grows into a seedling. This is germination.' } },
];

const WHY_STEPS = [
  { id: 'combine', title: 'Variation is slow to make', kind: 'choice', kicker: 'Think', img: IMG.dna, prompt: 'DNA copying is precise, so new variations appear slowly. How can new combinations of variations be made faster?',
    choices: [{ value: 'combine', label: 'Combine DNA from two individuals' }, { value: 'sloppy', label: 'Copy DNA less accurately', why: 'Many such copies could not work with the cell apparatus and would die.' }, { value: 'divide', label: 'Divide faster', why: 'Faster division still makes variations at the same slow rate per copy.' }],
    answer: 'combine', reveal: { zoom: { x: 540, y: 420, w: 460, h: 420 }, ring: { cx: 770, cy: 630, rx: 225, ry: 200 } },
    intro: { term: 'Accumulated variations', text: 'Two individuals in a population carry quite different patterns of accumulated variations.' }, result: { term: 'New combinations', text: 'Combining DNA from two individuals gives a new combination every time. These variations are already in living individuals, so they are not really harmful.' } },
  { id: 'double', title: 'The doubling problem', kind: 'chromosomes', img: IMG.meiosis },
  MEIOSIS_STEP,
];

const PUBERTY_STEPS = [
  { id: 'growth', title: 'Growth, then maturation', kind: 'growth', img: IMG.endocrine, rings: [{ cx: 228, cy: 800, rx: 75, ry: 35 }, { cx: 770, cy: 885, rx: 45, ry: 40 }] },
  { id: 'sort', title: 'Changes during puberty', kind: 'sort', img: IMG.endocrine, items: PUBERTY_CHANGES, hint: 'Some changes are common to boys and girls. Others differ.',
    rings: { Both: null, Girls: { cx: 228, cy: 800, rx: 75, ry: 35 }, Boys: { cx: 770, cy: 885, rx: 45, ry: 40 } } },
  { id: 'why', title: 'Why do these changes happen?', kind: 'choice', kicker: 'Think', img: IMG.endocrine, prompt: 'What do changes such as new hair-growth patterns signal?',
    choices: [{ value: 'mature', label: 'That sexual maturation is taking place' }, { value: 'ill', label: 'That the body is unwell', why: 'These are normal changes of growing up.' }, { value: 'old', label: 'That body growth has stopped completely', why: 'Body growth slows, but these changes signal maturing reproductive tissue.' }],
    answer: 'mature', reveal: { ring: { cx: 500, cy: 840, rx: 340, ry: 90 } },
    intro: { term: 'Testes and ovaries', text: 'The testes make the hormone testosterone. The ovaries also make some hormones.' }, result: { term: 'Sexual maturation', text: 'Many changes in puberty are signals that sexual maturation is taking place. Maturity does not mean the body or mind is ready for having children.' } },
];

const HEALTH_STEPS = [
  { id: 'female', title: 'Methods that act in the female body', kind: 'methods', img: IMG.female, tray: { x: 108, y: 640, gap: 76, w: 200, fs: 28 }, sites: {
    ovary: { x: 852, y: 352, r: 40, label: 'Ovary' }, oviduct: { x: 625, y: 385, r: 34, label: 'Oviduct (fallopian tube)' },
    uterus: { x: 706, y: 425, r: 40, label: 'Uterus' }, cervix: { x: 722, y: 540, r: 40, label: 'Cervix and vagina' } } },
  { id: 'male', title: 'Methods that act in the male body', kind: 'methods', img: IMG.male, tray: { x: 150, y: 36, dx: 290, w: 270, fs: 24 }, sites: {
    penis: { x: 300, y: 378, r: 46, label: 'Penis' }, vas: { x: 378, y: 200, r: 40, label: 'Vas deferens' } } },
  { id: 'std', title: 'Sexually transmitted diseases', kind: 'choice', kicker: 'Think', img: IMG.male, prompt: 'Which of these methods also helps prevent the spread of sexually transmitted diseases?',
    choices: [{ value: 'condom', label: 'Condom' }, { value: 'pill', label: 'Oral pills', why: 'Pills change the hormonal balance. They do not stop germs passing between bodies.' }, { value: 'copper', label: 'Copper-T', why: 'A copper-T is placed in the uterus. It does not stop germs passing between bodies.' }],
    answer: 'condom', intro: { term: 'Diseases', text: `Bacterial: ${STDS.bacterial.join(', ')}. Viral: ${STDS.viral.join(', ')}.` },
    result: { term: 'Condom', text: 'A covering on the penis during sex helps to prevent the transmission of many of these infections to some extent.' } },
];

const FISSION_STAGES = { id: 'binary', title: 'Binary fission step by step', kind: 'stages', img: IMG.fission, label: 'Time', left: 'One cell', right: 'Two cells', maxHeight: 460,
  prompt: 'Move the time slider. Watch one cell become two.', stages: [
    { label: 'One cell', ring: { cx: 85, cy: 40, rx: 82, ry: 42 }, term: 'One cell', text: 'A single cell with its DNA (the green chromosome).' },
    { label: 'DNA copied', ring: { cx: 85, cy: 165, rx: 82, ry: 45 }, term: 'DNA copied', text: 'The DNA is copied, so the cell now has two copies.' },
    { label: 'Splitting', ring: { cx: 140, cy: 293, rx: 112, ry: 48 }, term: 'Copies move apart', text: 'Each copy moves to one end and the cell begins to split in the middle.' },
    { label: 'Two cells', ring: { cx: 112, cy: 425, rx: 112, ry: 42 }, term: 'Two daughter cells', text: 'The cell splits into two equal halves. Each new cell has one copy of the DNA. This is binary fission.' },
  ] };

const PLACENTA_STEP = { id: 'placenta', title: 'The placenta feeds the embryo', kind: 'zoom', kicker: 'Explore', img: IMG.placenta, prompt: 'Tap a part to zoom in.', parts: [
  { id: 'all', label: 'Uterus', term: 'About nine months', text: 'The embryo grows inside the uterus and develops organs to become a foetus. Development takes about nine months.' },
  { id: 'placenta', label: 'Placenta', zoom: { x: 260, y: 230, w: 400, h: 400 }, ring: { cx: 500, cy: 430, rx: 110, ry: 180 }, term: 'Placenta', text: 'A disc embedded in the uterine wall. Villi on the embryo’s side are surrounded by the mother’s blood spaces: a large surface for glucose and oxygen to pass to the embryo.' },
  { id: 'cord', label: 'Cord', zoom: { x: 280, y: 380, w: 400, h: 450 }, ring: { cx: 450, cy: 640, rx: 160, ry: 210 }, term: 'Blood vessels', text: 'Blood vessels connect the embryo to the placenta. Wastes from the embryo pass back into the mother’s blood.' },
] };

const VEG_STEPS = [
  { id: 'bryo', title: 'Buds on a Bryophyllum leaf', kind: 'count', img: IMG.bryophyllum, prompt: 'Count the new plants growing from the notches of the leaf.', r: 24,
    items: [{ x: 262, y: 100 }, { x: 335, y: 88 }, { x: 408, y: 78 }, { x: 466, y: 70 }, { x: 552, y: 78 }, { x: 620, y: 95 }, { x: 682, y: 118 }, { x: 722, y: 170 }, { x: 737, y: 232 }, { x: 258, y: 195 }],
    intro: { term: 'Bryophyllum', text: 'Buds form in the notches along the leaf margin.' }, during: { term: 'Plantlets', text: 'Each bud has grown small leaves and roots.' },
    done: { term: 'Vegetative propagation', text: 'These buds fall on the soil and develop into new plants. A leaf has given rise to new plants.' } },
  { id: 'potato', title: 'Activity 7.5: potato buds', kind: 'choice', kicker: 'Predict', img: IMG.potato, prompt: 'Potato pieces are kept on wet cotton. Some pieces have a bud (notch), some do not. Which pieces give fresh shoots and roots?',
    choices: [{ value: 'bud', label: 'Only pieces with a bud' }, { value: 'all', label: 'All the pieces', why: 'A piece without a bud has no growing point. It does not sprout.' }, { value: 'big', label: 'Only the biggest pieces', why: 'Size does not matter. The bud does.' }],
    answer: 'bud', reveal: { zoom: { x: 230, y: 60, w: 400, h: 380 }, ring: { cx: 420, cy: 300, rx: 120, ry: 130 } },
    intro: { term: 'Notches', text: 'The surface of a potato has notches called eyes. Each holds a bud.' }, result: { term: 'Buds sprout', text: 'Shoots grow from the buds in the notches. The potato is a stem that stores food.' } },
  { id: 'money', title: 'Activity 7.6: money-plant cuttings', kind: 'choice', kicker: 'Predict', img: IMG.moneyplant, prompt: 'Some money-plant pieces contain a leaf. Others are cut from between two leaves. Which pieces grow fresh leaves in water?',
    choices: [{ value: 'leaf', label: 'Pieces that contain a leaf' }, { value: 'between', label: 'Pieces from between two leaves', why: 'New roots and leaves grow from the point where a leaf joins the stem. A piece without it does not grow.' }, { value: 'both', label: 'Both kinds equally', why: 'Only pieces with the point where a leaf joins the stem grow.' }],
    answer: 'leaf', reveal: { ring: { cx: 612, cy: 132, rx: 60, ry: 50 } },
    intro: { term: 'Cuttings', text: 'Dip one end of each piece in water and watch for a few days.' }, result: { term: 'Stem with a leaf', text: 'Pieces with a leaf (and the bud where it joins the stem) grow roots and fresh leaves. The stem has given rise to a new plant.' } },
  { id: 'why', title: 'Why grow plants this way?', kind: 'choice', kicker: 'Think', img: IMG.bryophyllum, prompt: 'Banana, orange, rose and jasmine have lost the capacity to produce seeds. How are they grown?',
    choices: [{ value: 'veg', label: 'By vegetative propagation, such as layering or grafting' }, { value: 'seed', label: 'From seeds', why: 'These plants do not produce seeds.' }, { value: 'spore', label: 'From spores', why: 'Flowering plants do not grow from spores.' }],
    answer: 'veg', intro: { term: 'Agriculture', text: 'Sugarcane, roses and grapes are grown by layering or grafting.' },
    result: { term: 'Advantages', text: 'Such plants flower and fruit earlier than plants from seeds. All new plants are genetically similar to the parent and have all its characteristics.' } },
  { id: 'tissue', title: 'Tissue culture', kind: 'sequence', img: IMG.tissue, prompt: 'Put the steps of tissue culture in order.', items: TISSUE_CULTURE_STEPS,
    intro: { term: 'Tissue culture', text: 'New plants grown from a few cells of the growing tip, in disease-free conditions.' },
    done: { term: 'Many plants from one parent', text: 'Tissue culture is commonly used for ornamental plants. The plantlets in this jar grew from cells in a medium.' } },
];

const PLASMODIUM_STEP = { id: 'multi', title: 'Multiple fission in Plasmodium', kind: 'choice', kicker: 'Predict', img: IMG.plasmodium,
  prompt: 'The malarial parasite Plasmodium lives in red blood cells. One Plasmodium cell divides into many daughter cells at the same time. What is this called?',
  choices: [{ value: 'multiple', label: 'Multiple fission' }, { value: 'binary', label: 'Binary fission', why: 'Binary fission gives only two cells.' }, { value: 'budding', label: 'Budding', why: 'In budding a small outgrowth grows on the parent. Here the whole cell splits into many.' }],
  answer: 'multiple', reveal: { zoom: { x: 150, y: 110, w: 360, h: 220 }, ring: { cx: 230, cy: 190, rx: 55, ry: 40 } },
  intro: { term: 'Plasmodium', text: 'The dark purple cells are Plasmodium parasites among red blood cells.' },
  result: { term: 'Multiple fission', text: 'The nucleus divides many times first. Then the cell splits into many daughter cells simultaneously. Amoeba and Leishmania give only two.' } };

/* ---------------- Generic step types ---------------- */

const pic = (img, extra = {}) => ({ src: img.src, w: img.w, h: img.h, alt: img.alt, ...extra });

// Segmented "tap a part to zoom in".
function ZoomStep({ s }) {
  const [v, setV] = useState(s.parts[0].id);
  const p = s.parts.find((x) => x.id === v);
  return <>
    <Prompt kicker={s.kicker}>{s.prompt}</Prompt>
    <Segments value={v} onChange={setV} options={s.parts.map((x) => ({ value: x.id, label: x.label }))} />
    <Picture {...pic(s.img)} zoom={p.zoom || null} ring={p.ring || null} maxHeight={s.maxHeight} />
    <Caption term={p.term || p.label}>{p.text}</Caption>
  </>;
}

// Tap parts on the picture; each part shows a ring and a caption. Tracks how many were found.
function TapStep({ s }) {
  const [v, setV] = useState(null);
  const [seen, setSeen] = useState([]);
  const p = s.parts.find((x) => x.id === v);
  const tap = (id) => { setV(id); setSeen((old) => (old.includes(id) ? old : [...old, id])); };
  const ringOf = (x) => x.ring || { cx: x.x + x.w / 2, cy: x.y + x.h / 2, rx: x.w / 2 + 8, ry: x.h / 2 + 8 };
  return <>
    <Prompt kicker={s.kicker}>{s.prompt}</Prompt>
    <Picture {...pic(s.img)} parts={s.parts} onPart={tap} activePart={v} ring={p ? ringOf(p) : null} zoom={p?.zoom || s.zoomAll || null} maxHeight={s.maxHeight}>
      {s.marks !== false && s.parts.filter((x) => seen.includes(x.id) && x.id !== v).map((x) => <circle key={x.id} cx={ringOf(x).cx} cy={ringOf(x).cy} r={Math.max(9, s.img.w / 90)} fill="#2f8a5b" stroke="#fff" strokeWidth={Math.max(3, s.img.w / 300)} pointerEvents="none" />)}
    </Picture>
    <Row>
      <span className="lk-count">{seen.length} of {s.parts.length} found</span>
      {s.parts.map((x) => <button key={x.id} type="button" className={`repro-chip ${v === x.id ? 'on' : ''} ${seen.includes(x.id) ? 'seen' : ''}`} onClick={() => tap(x.id)}>{x.label}</button>)}
    </Row>
    {p ? <Caption term={p.term || p.label}>{p.text}</Caption>
      : seen.length === s.parts.length && s.done ? <Caption term={s.done.term}>{s.done.text}</Caption>
      : <Caption term={s.intro.term}>{s.intro.text}</Caption>}
  </>;
}

// Tap parts in a fixed order; numbered markers and arrows build up.
function OrderStep({ s }) {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const next = s.order[done];
  const tap = (id) => {
    if (!next) return;
    if (id === next.id) { setDone(done + 1); setMiss(null); } else setMiss(s.order.find((f) => f.id === id)?.label || id);
  };
  const path = s.order.slice(0, done);
  const r = s.marker || 26;
  return <>
    <Prompt kicker={s.kicker}>{s.prompt}</Prompt>
    <Picture {...pic(s.img)} parts={s.order} onPart={tap} zoom={s.zoom || null} maxHeight={s.maxHeight}>
      {path.slice(1).map((f, i) => <Arrow key={f.id} x1={path[i].at.x} y1={path[i].at.y} x2={f.at.x} y2={f.at.y} color={s.color || '#287fd1'} width={r / 3} head={r} />)}
      {path.map((f, i) => <g key={f.id} pointerEvents="none"><circle cx={f.at.x} cy={f.at.y} r={r} fill={s.color || '#287fd1'} stroke="#fff" strokeWidth={r / 5} /><text x={f.at.x} y={f.at.y + r * 0.38} textAnchor="middle" fill="#fff" style={{ font: `700 ${r * 1.1}px Inter, system-ui, sans-serif` }}>{i + 1}</text></g>)}
    </Picture>
    <Row>
      <span className="lk-count">{done} of {s.order.length}</span>
      {[...s.order].sort((a, b) => a.label.localeCompare(b.label)).map((x) => <button key={x.id} type="button" className={`repro-chip ${s.order.indexOf(x) < done ? 'seen' : ''}`} onClick={() => tap(x.id)}>{x.label}</button>)}
      <Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button>
    </Row>
    {miss ? <Caption tone="warn" term="Not yet">{s.missText ? s.missText(miss, path.at(-1)) : `The ${miss.toLowerCase()} comes later. What comes after the ${path.length ? path.at(-1).label.toLowerCase() : 'start'}?`}</Caption>
      : done === s.order.length ? <Caption term={s.done.term}>{s.done.text}</Caption>
      : done ? <Caption term={s.order[done - 1].label}>{s.order[done - 1].note}</Caption>
      : <Caption term={s.intro.term}>{s.intro.text}</Caption>}
  </>;
}

// "Count next" marks items on the picture one by one.
function CountStep({ s }) {
  const [n, setN] = useState(0);
  const r = s.r || 22;
  return <>
    <Prompt kicker={s.kicker || 'Count'}>{s.prompt}</Prompt>
    <Picture {...pic(s.img)} zoom={s.zoom || null} maxHeight={s.maxHeight}>
      {s.items.slice(0, n).map((it, i) => <g key={i} pointerEvents="none">
        <circle cx={it.x} cy={it.y} r={it.r || r} fill="none" stroke="#fff" strokeWidth={r / 3} />
        <circle cx={it.x} cy={it.y} r={it.r || r} fill="none" stroke={s.color || '#d0342c'} strokeWidth={r / 6} />
        <text x={it.x + (it.r || r) * 0.8} y={it.y - (it.r || r) * 0.8} className="repro-num" style={{ fontSize: Math.max(24, r * 1.1) }}>{i + 1}</text>
      </g>)}
    </Picture>
    <Row>
      <Button onClick={() => setN(Math.min(s.items.length, n + 1))} disabled={n >= s.items.length}>{s.button || 'Count next'}</Button>
      <Button ghost onClick={() => setN(0)}>Reset</Button>
      <span className="lk-count">{n} counted</span>
    </Row>
    {n >= s.items.length ? <Caption term={s.done.term}>{s.done.text}</Caption>
      : n > 0 && s.during ? <Caption term={s.during.term}>{s.during.text}</Caption>
      : <Caption term={s.intro.term}>{s.intro.text}</Caption>}
  </>;
}

// Predict, then reveal. After the answer the picture can zoom or ring the evidence.
function ChoiceStep({ s }) {
  const [pick, setPick] = useState(null);
  const right = pick === s.answer;
  return <>
    <Prompt kicker={s.kicker || 'Predict'}>{s.prompt}</Prompt>
    <Picture {...pic(s.img)} zoom={pick && s.reveal?.zoom ? s.reveal.zoom : s.zoom || null} ring={pick ? s.reveal?.ring || null : null} maxHeight={s.maxHeight} />
    <div className="repro-choices" role="group" aria-label="Choose an answer">
      {s.choices.map((c) => <button key={c.value} type="button" aria-pressed={pick === c.value}
        className={`repro-choice ${pick === c.value ? (right ? 'right' : 'wrong') : ''} ${pick && c.value === s.answer ? 'answer' : ''}`}
        onClick={() => setPick(c.value)}>{c.label}</button>)}
    </div>
    {!pick ? <Caption term={s.intro.term}>{s.intro.text}</Caption>
      : right ? <Caption term={s.result.term}>{s.result.text}</Caption>
      : <Caption tone="warn" term="Look again">{s.choices.find((c) => c.value === pick)?.why || s.result.text}</Caption>}
  </>;
}

// A time slider that walks through the panels of a sequence figure (zoom + ring per stage),
// or cross-fades between several images (stages with their own img).
function StagesStep({ s }) {
  const [i, setI] = useState(0);
  const st = s.stages[i];
  return <>
    <Prompt kicker={s.kicker || 'Observe'}>{s.prompt}</Prompt>
    {s.stages[0].img ? <div className="repro-stack">
      {s.stages.map((x, k) => <div key={k} className="repro-layer" style={{ opacity: k === i ? 1 : 0, position: k ? 'absolute' : 'relative' }} aria-hidden={k !== i}>
        <Picture {...pic(x.img)} zoom={x.zoom || null} maxHeight={s.maxHeight} />
      </div>)}
    </div>
      : <Picture {...pic(s.img)} zoom={st.zoom || null} ring={st.ring || null} maxHeight={s.maxHeight}>{st.arrows?.map((a, k) => <Arrow key={k} {...a} />)}</Picture>}
    <Slider label={s.label} value={i} min={0} max={s.stages.length - 1} onChange={setI} format={() => st.label} left={s.left} right={s.right} />
    <Caption term={st.term || st.label}>{st.text}</Caption>
  </>;
}

const KINDS = { zoom: ZoomStep, tap: TapStep, order: OrderStep, count: CountStep, choice: ChoiceStep, stages: StagesStep };

/* ---------------- Custom steps ---------------- */

// 7.1: copy a strand of DNA; some copies change a little, some too much.
const ORIGINAL = makeStrand(12, 7);
function DnaCopyStep({ s }) {
  const [copies, setCopies] = useState([]);
  const make = () => {
    const rng = makeRng(copies.length * 7919 + 13);
    const rate = [0, 0.08, 0.12, 0, 0.3, 0.1][copies.length % 6];
    const strand = copyStrand(ORIGINAL, rate, rng);
    setCopies([...copies, { strand, changes: countDifferences(ORIGINAL, strand) }]);
  };
  const last = copies.at(-1);
  const outcome = last ? copyOutcome(last.changes) : null;
  const row = (strand, ref) => <div className="repro-strand">{strand.map((b, i) => <span key={i} className={ref && b !== ref[i] ? 'changed' : ''}>{b}</span>)}</div>;
  return <>
    <Prompt kicker="Try">Press <b>Copy DNA</b>. Compare each copy with the original.</Prompt>
    <Picture {...pic(s.img)} zoom={s.zoom} maxHeight={260} />
    <div className="repro-strands">
      <small>Original</small>{row(ORIGINAL, null)}
      <small>{last ? `Copy ${copies.length}: ${last.changes} change${last.changes === 1 ? '' : 's'}` : 'Copy'}</small>{row(last ? last.strand : ORIGINAL.map(() => '·'), last ? ORIGINAL : null)}
    </div>
    <Row>
      <Button onClick={make}>Copy DNA</Button>
      <Button ghost onClick={() => setCopies([])}>Reset</Button>
      <span className="lk-count">{copies.filter((c) => copyOutcome(c.changes) !== 'dies').length} living · {copies.filter((c) => copyOutcome(c.changes) === 'dies').length} died</span>
    </Row>
    {!last ? <Caption term="DNA copying">A cell makes a copy of its DNA before it divides. The copying reactions are not perfectly accurate.</Caption>
      : outcome === 'identical' ? <Caption term="Identical copy">No change this time. The new cell will be just like the parent.</Caption>
      : outcome === 'variant' ? <Caption term="A small variation">The copy is similar but not identical. The new cell can still live.</Caption>
      : <Caption tone="bad" term="Too many changes">This copy cannot work with the cell apparatus it inherits. Such a new cell simply dies.</Caption>}
  </>;
}

// 7.1.1: warm the water; only bacteria that tolerate the heat survive.
function HeatStep({ s }) {
  const [temp, setTemp] = useState(27);
  const [mode, setMode] = useState('varied');
  const tol = useMemo(() => makeBacteria({ count: s.spots.length, variation: mode === 'varied' ? 4 : 0, seed: 3 }), [mode, s.spots.length]);
  const alive = surviveHeat(tol, temp);
  const n = alive.filter(Boolean).length;
  return <>
    <Prompt kicker="Try">Warm the water. Then switch between identical and varied bacteria.</Prompt>
    <Segments value={mode} onChange={setMode} options={[{ value: 'same', label: 'All identical' }, { value: 'varied', label: 'With variation' }]} />
    <Picture {...pic(s.img)} maxHeight={s.maxHeight}>
      {s.spots.map((p, i) => <g key={i} pointerEvents="none">
        <circle cx={p.x} cy={p.y} r={s.r} fill={alive[i] ? 'none' : '#1f293399'} stroke={alive[i] ? '#2f8a5b' : '#fff'} strokeWidth={s.r / 4} />
        {!alive[i] && <path d={`M${p.x - s.r * 0.5} ${p.y - s.r * 0.5}L${p.x + s.r * 0.5} ${p.y + s.r * 0.5}M${p.x + s.r * 0.5} ${p.y - s.r * 0.5}L${p.x - s.r * 0.5} ${p.y + s.r * 0.5}`} stroke="#fff" strokeWidth={s.r / 4} />}
      </g>)}
    </Picture>
    <Slider label="Water temperature" value={temp} min={26} max={34} onChange={setTemp} format={(v) => `${v} °C`} left="Temperate water" right="After warming" />
    {n === s.spots.length ? <Caption term={`${n} of ${s.spots.length} alive`}>The water still suits the whole population.</Caption>
      : n === 0 ? <Caption tone="bad" term="Population wiped out">{mode === 'same' ? 'All the bacteria were the same, so the change killed every one of them.' : 'Even the most heat-resistant variants die at this temperature.'}</Caption>
      : <Caption term={`${n} of ${s.spots.length} survive`}>Most bacteria die, but a few variants resist the heat. They will survive and grow further.</Caption>}
  </>;
}

// Tap-on-picture cuts (Planaria pieces, Spirogyra fragments). positions are fractions along a line.
function CutStep({ s }) {
  const [cuts, setCuts] = useState([]);
  const { a, b } = s.line; // ends of the body/filament in image units
  const at = (t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const ang = Math.atan2(b.y - a.y, b.x - a.x); const nx = -Math.sin(ang); const ny = Math.cos(ang);
  const add = (t) => setCuts((c) => (s.slots ? (c.includes(t) ? c.filter((x) => x !== t) : [...c, t].sort((p, q) => p - q)) : addCut(c, t, s.max || 3)));
  const pieces = regenerationPieces(cuts);
  const half = s.width / 2;
  return <>
    <Prompt kicker="Try">{s.prompt}</Prompt>
    <Picture {...pic(s.img)} maxHeight={s.maxHeight}>
      {(s.slots || [0.25, 0.5, 0.75]).map((t) => { const p = at(t); const on = cuts.includes(t); return <g key={t} role="button" tabIndex={0} aria-label={`Cut at ${Math.round(t * 100)} percent`} className="repro-cut" onClick={() => add(t)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add(t); } }}>
        <line x1={p.x - nx * half} y1={p.y - ny * half} x2={p.x + nx * half} y2={p.y + ny * half} stroke="transparent" strokeWidth={s.width * 0.5} />
        <line x1={p.x - nx * half} y1={p.y - ny * half} x2={p.x + nx * half} y2={p.y + ny * half} stroke={on ? '#c2412d' : '#ffffff'} strokeWidth={on ? 8 : 5} strokeDasharray={on ? undefined : '14 10'} className="repro-cut-line" />
      </g>; })}
      {cuts.length > 0 && pieces.map((p, i) => { const m = at((p.from + p.to) / 2); return <g key={i} pointerEvents="none"><circle cx={m.x + nx * (half + 34)} cy={m.y + ny * (half + 34)} r={26} fill="#1f2a37" /><text x={m.x + nx * (half + 34)} y={m.y + ny * (half + 34) + 10} textAnchor="middle" fill="#fff" style={{ font: '700 28px Inter, system-ui, sans-serif' }}>{i + 1}</text></g>; })}
    </Picture>
    <Row>
      <span className="lk-count">{cuts.length} cut{cuts.length === 1 ? '' : 's'} · {cuts.length + 1} piece{cuts.length ? 's' : ''}</span>
      {(s.slots || [0.25, 0.5, 0.75]).map((t, i) => <button key={t} type="button" className={`repro-chip ${cuts.includes(t) ? 'on' : ''}`} onClick={() => add(t)}>Cut {i + 1}</button>)}
      <Button ghost onClick={() => setCuts([])}>Reset</Button>
    </Row>
    {cuts.length === 0 ? <Caption term={s.intro.term}>{s.intro.text}</Caption> : <Caption term={s.result.term(cuts.length + 1)}>{s.result.text(cuts.length + 1, pieces)}</Caption>}
  </>;
}

// Drag pollen from an anther to a stigma (or tap "Carry pollen" to do it with the keyboard).
function PollenStep({ s }) {
  const [kind, setKind] = useState('self');
  const start = kind === 'self' ? s.anther : s.anther2;
  const [pos, setPos] = useState(s.anther);
  const [result, setResult] = useState(null);
  const target = s.stigma;
  const drop = (p) => {
    const d = Math.hypot(p.x - target.x, p.y - target.y);
    if (d < target.r) { setPos({ x: target.x, y: target.y }); setResult('ok'); }
    else { setResult(Math.hypot(p.x - start.x, p.y - start.y) < 40 ? null : 'miss'); setPos(start); }
  };
  const { dragging, dragProps } = useDrag({ onMove: (p) => setPos(p), onEnd: (p) => drop(p) });
  return <>
    <Prompt kicker="Try">Drag the pollen from the anther to the stigma.</Prompt>
    <Segments value={kind} onChange={(v) => { setKind(v); setResult(null); setPos(v === 'self' ? s.anther : s.anther2); }} options={[{ value: 'self', label: 'Same flower' }, { value: 'cross', label: 'Another flower' }]} />
    <Picture {...pic(s.img)} maxHeight={s.maxHeight}>
      <circle cx={target.x} cy={target.y} r={target.r} fill="none" stroke={result === 'ok' ? '#2f8a5b' : '#ffffff'} strokeWidth={6} strokeDasharray={result === 'ok' ? undefined : '12 9'} pointerEvents="none" />
      {kind === 'cross' && <text x={s.fromNote.x} y={s.fromNote.y} textAnchor="end" className="repro-tag" style={{ fontSize: 28 }}>Pollen from another flower</text>}
      <g {...dragProps} role="button" tabIndex={0} aria-label="Pollen grains. Press Enter to carry them to the stigma" onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(target); } }}>
        <circle cx={pos.x} cy={pos.y} r={46} fill="transparent" />
        {[[0, 0], [-16, -10], [14, -14], [-8, 14], [16, 10], [2, -24]].map(([dx, dy], i) => <circle key={i} cx={pos.x + dx} cy={pos.y + dy} r={9} fill="#f2c230" stroke="#8a6400" strokeWidth={2.5} />)}
        {!dragging && result !== 'ok' && <circle cx={pos.x} cy={pos.y} r={40} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="8 8" className="repro-pulse" />}
      </g>
    </Picture>
    <Row><Button onClick={() => drop(target)}>Carry pollen</Button><Button ghost onClick={() => { setPos(start); setResult(null); }}>Reset</Button></Row>
    {result === 'ok' ? <Caption term={pollinationKind('a', kind === 'self' ? 'a' : 'b') === 'self' ? 'Self-pollination' : 'Cross-pollination'}>{kind === 'self' ? 'Pollen reached the stigma of the same flower.' : 'Pollen from one flower reached the stigma of another. Wind, water or animals carry it.'}</Caption>
      : result === 'miss' ? <Caption tone="warn" term="Not on the stigma">Pollen must land on the stigma, the sticky tip of the pistil.</Caption>
      : <Caption term="Pollination">Pollen must be transferred from the stamen to the stigma.</Caption>}
  </>;
}

// Slider grows the pollen tube along a path drawn over the flower section.
function TubeStep({ s }) {
  const [t, setT] = useState(0);
  const pts = s.path; const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i += 1) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  let left = total * t / 100; const drawn = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i += 1) { const k = Math.min(1, left / seg[i - 1]); drawn.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); left -= seg[i - 1]; }
  const tip = drawn.at(-1);
  return <>
    <Prompt kicker="Observe">Move the slider. Watch a tube grow from the pollen grain to the ovule.</Prompt>
    <Picture {...pic(s.img)} zoom={s.zoom} maxHeight={s.maxHeight}>
      <polyline points={drawn.map((p) => p.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={drawn.map((p) => p.join(',')).join(' ')} fill="none" stroke="#c98a00" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r={14} fill="#f2c230" stroke="#8a6400" strokeWidth={3} />
      {t > 2 && <circle cx={tip[0]} cy={tip[1]} r={8} fill="#c2412d" stroke="#fff" strokeWidth={3} />}
      {t >= 100 && <circle cx={tip[0]} cy={tip[1]} r={34} fill="none" stroke="#2f8a5b" strokeWidth={6} />}
    </Picture>
    <Slider label="Pollen tube" value={t} min={0} max={100} onChange={setT} format={(v) => `${v}%`} left="On the stigma" right="At the ovule" />
    {t < 25 ? <Caption term="Pollen on the stigma">The pollen grain has landed on a suitable stigma.</Caption>
      : t < 100 ? <Caption term="Pollen tube">A tube grows out of the pollen grain and travels through the style towards the ovary.</Caption>
      : <Caption term="Fertilisation">The male germ-cell fuses with the egg cell in the ovule. The zygote forms.</Caption>}
  </>;
}

// Puberty: age slider moves two meters; mature gonads get a dashed ring on the picture.
function GrowthStep({ s }) {
  const [age, setAge] = useState(9);
  const g = bodyGrowthRate(age); const m = reproductiveMaturity(age);
  return <>
    <Prompt kicker="Try">Move the age slider. Compare body growth with the maturing of reproductive tissue.</Prompt>
    <Picture {...pic(s.img)} maxHeight={s.maxHeight}>
      {m > 0.5 && s.rings.map((r, i) => <ellipse key={i} {...r} className="lk-ring" fill="none" strokeWidth={5} />)}
    </Picture>
    <div className="repro-meters">
      <div className="repro-meter"><span>General body growth</span><i><b style={{ width: `${g * 100}%`, background: '#287fd1' }} /></i></div>
      <div className="repro-meter"><span>Reproductive tissue (testes, ovaries)</span><i><b style={{ width: `${m * 100}%`, background: '#2f8a5b' }} /></i></div>
    </div>
    <Slider label="Age" value={age} min={8} max={18} onChange={setAge} format={(v) => `${v} years`} left="Childhood" right="Adult" />
    {m < 0.3 ? <Caption term="Growth">The body's resources go mainly into growing larger.</Caption>
      : g > 0.3 ? <Caption term="Puberty">As general body growth begins to slow down, reproductive tissues begin to mature.</Caption>
      : <Caption term="Sexual maturity">Reproductive tissues are mature. The timing differs from person to person.</Caption>}
  </>;
}

// Sort puberty changes into Both / Boys / Girls.
function SortStep({ s }) {
  const [i, setI] = useState(0);
  const [miss, setMiss] = useState(null);
  const [placed, setPlaced] = useState([]);
  const items = s.items; const cur = items[i];
  const choose = (g) => {
    if (!cur) return;
    if (g === cur.group) { setPlaced([...placed, cur]); setI(i + 1); setMiss(null); } else setMiss(g);
  };
  return <>
    <Prompt kicker="Think">Who shows this change: both boys and girls, only boys or only girls?</Prompt>
    <Picture {...pic(s.img)} ring={cur ? s.rings[cur.group] : null} maxHeight={s.maxHeight} />
    {cur && <p className="repro-card">{cur.text}</p>}
    <div className="repro-choices three" role="group" aria-label="Choose a group">
      {['Both', 'Boys', 'Girls'].map((g) => <button key={g} type="button" className="repro-choice" disabled={!cur} onClick={() => choose(g)}>{g === 'Both' ? 'Both' : `Only ${g.toLowerCase()}`} <small>{placed.filter((p) => p.group === g).length}</small></button>)}
    </div>
    {miss ? <Caption tone="warn" term="Look again">{cur.text} is seen in {cur.group === 'Both' ? 'both boys and girls' : `${cur.group.toLowerCase()} only`}.</Caption>
      : !cur ? <Caption term="Sexual maturation">These changes happen slowly, over months and years, and at different ages in different people.</Caption>
      : <Caption term={`${i} of ${items.length} sorted`}>{s.hint}</Caption>}
  </>;
}

// 7.3.3(c): day slider through the monthly cycle.
function CycleStep({ s }) {
  const [day, setDay] = useState(1);
  const [fert, setFert] = useState(false);
  const st = cycleState(day, { fertilised: fert });
  const k = (day - 1) / 27; const x = s.track.x0 + (s.track.x1 - s.track.x0) * k;
  return <>
    <Prompt kicker="Try">Slide through the days of one cycle. Watch the uterus lining.</Prompt>
    <Segments value={fert ? 'yes' : 'no'} onChange={(v) => setFert(v === 'yes')} options={[{ value: 'no', label: 'Egg not fertilised' }, { value: 'yes', label: 'Egg fertilised' }]} />
    <Picture {...pic(s.img)} zoom={s.zoom || null} maxHeight={s.maxHeight}>
      <line x1={x} y1={s.track.y0} x2={x} y2={s.track.y1} stroke="#c2412d" strokeWidth={5} pointerEvents="none" />
      <rect x={x - 46} y={s.track.y0 - 44} width={92} height={40} rx={8} fill="#c2412d" pointerEvents="none" />
      <text x={x} y={s.track.y0 - 14} textAnchor="middle" fill="#fff" style={{ font: '700 26px Inter, system-ui, sans-serif' }} pointerEvents="none">Day {day}</text>
      {fert && day > 14 && <rect x={s.track.x0 + (s.track.x1 - s.track.x0) * (14 / 27)} y={s.track.y0} width={(s.track.x1 - s.track.x0) * (13 / 27)} height={s.track.y1 - s.track.y0} fill="#2f8a5b22" stroke="#2f8a5b" strokeWidth={3} strokeDasharray="10 8" pointerEvents="none" />}
    </Picture>
    <Slider label="Day of the cycle" value={day} min={1} max={28} onChange={setDay} format={(v) => `Day ${v}`} left="Day 1" right="Day 28" />
    {st.phase === 'menstruation' ? <Caption term="Menstruation">The thick lining from the last cycle breaks and comes out through the vagina as blood and mucous. It lasts about two to eight days.</Caption>
      : st.egg === 'alive' ? <Caption term="Egg released">An ovary releases one egg. If it is not fertilised, it lives for about one day.</Caption>
      : fert && day > 14 ? <Caption term="Lining kept">The zygote becomes an embryo and is implanted in the thick lining. No menstruation follows.</Caption>
      : day > 14 ? <Caption term="Lining not needed">The egg was not fertilised. At the end of the cycle the lining breaks down: the next menstruation.</Caption>
      : <Caption term="Lining thickens">The uterus prepares every month. Its lining becomes thick, spongy and rich in blood.</Caption>}
  </>;
}

const SHORT = { vaginal: 'Covering', pill: 'Pills', 'copper-t': 'Copper-T', 'tube-block': 'Tube blocked', condom: 'Condom', 'vas-block': 'Vas blocked' };

// 7.3.3(d): drag each contraceptive method to the place where it acts (or pick a method, then tap a place).
function MethodsStep({ s }) {
  const methods = CONTRACEPTIVES.filter((m) => s.sites[m.blocksAt]);
  const [sel, setSel] = useState(null);
  const [placed, setPlaced] = useState({});
  const [miss, setMiss] = useState(null);
  const [drag, setDrag] = useState(null);
  const tryPlace = (id, site) => {
    if (!id || !site) return;
    if (methodActsAt(id, site)) { setPlaced((p) => ({ ...p, [id]: site })); setMiss(null); setSel(null); } else setMiss({ id, site });
  };
  const siteAt = (p) => Object.entries(s.sites).find(([, z]) => Math.hypot(p.x - z.x, p.y - z.y) < z.r)?.[0];
  const { dragProps } = useDrag({ onMove: (p) => setDrag((d) => d && { ...d, ...p }), onEnd: (p) => { const d = drag; setDrag(null); if (d) tryPlace(d.id, siteAt(p)); } });
  const last = Object.keys(placed).at(-1); const lm = last && contraceptive(last);
  const tray = s.tray;
  return <>
    <Prompt kicker="Try">Drag each method to the place where it acts. Or pick a method, then tap the place.</Prompt>
    <Picture {...pic(s.img)} maxHeight={s.maxHeight}>
      {Object.entries(s.sites).map(([site, z]) => { const done = Object.values(placed).includes(site); return <g key={site} role="button" tabIndex={0} aria-label={`Place: ${z.label}`} className="repro-site" onClick={() => tryPlace(sel, site)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryPlace(sel, site); } }}>
        <circle cx={z.x} cy={z.y} r={z.r} fill={done ? '#2f8a5b22' : 'transparent'} stroke={done ? '#2f8a5b' : sel ? '#287fd1' : '#1f293366'} strokeWidth={5} strokeDasharray={done ? undefined : '12 9'} />
        {done && <path d={`M${z.x - z.r * 0.4} ${z.y}l${z.r * 0.3} ${z.r * 0.3}l${z.r * 0.55} -${z.r * 0.6}`} fill="none" stroke="#2f8a5b" strokeWidth={z.r / 6} strokeLinecap="round" strokeLinejoin="round" />}
      </g>; })}
      {methods.filter((m) => !placed[m.id]).map((m, i) => { const p = drag?.id === m.id ? drag : { x: tray.x + i * (tray.dx || 0), y: tray.y + i * (tray.gap || 0) }; return <g key={m.id} {...dragProps} onPointerDown={(e) => { setSel(m.id); setDrag({ id: m.id, x: p.x, y: p.y }); dragProps.onPointerDown(e); }} role="button" tabIndex={0} aria-label={`Method: ${m.name}`} aria-pressed={sel === m.id} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(m.id); } }}>
        <rect x={p.x - tray.w / 2} y={p.y - tray.fs} width={tray.w} height={tray.fs * 2} rx={10} fill={sel === m.id ? '#1f2a37' : '#fff'} stroke="#1f2a37" strokeWidth={3} />
        <text x={p.x} y={p.y + tray.fs * 0.36} textAnchor="middle" style={{ font: `700 ${tray.fs}px Inter, system-ui, sans-serif`, fill: sel === m.id ? '#fff' : '#1f2933' }}>{SHORT[m.id] || m.name}</text>
      </g>; })}
    </Picture>
    <Row>
      <span className="lk-count">{Object.keys(placed).length} of {methods.length} placed</span>
      {methods.filter((m) => !placed[m.id]).map((m) => <button key={m.id} type="button" className={`repro-chip ${sel === m.id ? 'on' : ''}`} onClick={() => setSel(m.id)}>{m.name}</button>)}
      <Button ghost onClick={() => { setPlaced({}); setSel(null); setMiss(null); }}>Reset</Button>
    </Row>
    {miss ? <Caption tone="warn" term="Not there">{contraceptive(miss.id).name}: {contraceptive(miss.id).how}</Caption>
      : Object.keys(placed).length === methods.length ? <Caption term="All methods placed">Every method stops the sperm and egg from meeting, or stops an egg being released. Only the condom also helps prevent sexually transmitted diseases.</Caption>
      : lm ? <Caption term={`${lm.name} · ${lm.category}`}>{lm.how} {lm.sideEffect}</Caption>
      : <Caption term="Contraception">Methods to avoid pregnancy act in different places in the body.</Caption>}
  </>;
}

// Put steps in order with buttons (tissue culture).
function SequenceStep({ s }) {
  const [done, setDone] = useState(0);
  const [miss, setMiss] = useState(null);
  const shuffled = useMemo(() => [...s.items].map((x, i) => ({ x, i })).sort((a, b) => ((a.i * 7) % 5) - ((b.i * 7) % 5)), [s.items]);
  return <>
    <Prompt kicker="Think">{s.prompt}</Prompt>
    <Picture {...pic(s.img)} maxHeight={s.maxHeight} />
    <ol className="repro-seq">{s.items.slice(0, done).map((x) => <li key={x}>{x}</li>)}</ol>
    <div className="repro-choices" role="group" aria-label="Next step">
      {shuffled.filter((o) => o.i >= done).map((o) => <button key={o.x} type="button" className="repro-choice" onClick={() => { if (o.i === done) { setDone(done + 1); setMiss(null); } else setMiss(o.x); }}>{o.x}</button>)}
    </div>
    <Row><span className="lk-count">{done} of {s.items.length}</span><Button ghost onClick={() => { setDone(0); setMiss(null); }}>Reset</Button></Row>
    {miss ? <Caption tone="warn" term="Not yet">That comes later.</Caption>
      : done === s.items.length ? <Caption term={s.done.term}>{s.done.text}</Caption>
      : <Caption term={s.intro.term}>{s.intro.text}</Caption>}
  </>;
}

// Germ cells: meiosis on or off, generations slider.
function ChromosomeStep({ s }) {
  const [gen, setGen] = useState(0);
  const [meiosis, setMeiosis] = useState(false);
  const n = chromosomesAfterGenerations(46, gen, meiosis);
  return <>
    <Prompt kicker="Predict">Two germ-cells join in every generation. Turn meiosis on and off, then move through generations.</Prompt>
    <Segments value={meiosis ? 'on' : 'off'} onChange={(v) => setMeiosis(v === 'on')} options={[{ value: 'off', label: 'Germ-cells: full DNA' }, { value: 'on', label: 'Germ-cells by meiosis' }]} />
    <Picture {...pic(s.img)} maxHeight={s.maxHeight} />
    <div className="repro-counter"><span>Chromosomes in each body cell</span><b className={n === 46 ? 'ok' : 'bad'}>{n}</b></div>
    <Slider label="Generation" value={gen} min={0} max={4} onChange={setGen} format={(v) => `${v}`} left="Parents" right="4 generations later" />
    {meiosis ? <Caption term="Meiosis">Germ-cells get half the chromosomes ({gameteChromosomes(46)}). Two of them make a zygote with {zygoteChromosomes(23, 23)} again, in every generation.</Caption>
      : gen === 0 ? <Caption term="Human body cell">A human body cell has 46 chromosomes.</Caption>
      : <Caption tone="bad" term="DNA doubles">Without halving, each generation has twice the DNA of the last. This would upset the control of the cell by its DNA.</Caption>}
  </>;
}

// Spores burst from a sporangium and land on a dry or moist surface.
function SporeStep({ s }) {
  const [burst, setBurst] = useState(false);
  const [surface, setSurface] = useState('moist');
  const t = useTicker(burst);
  const k = Math.min(1, t / 1.6);
  const grows = sporeGerminates(surface);
  return <>
    <Prompt kicker="Try">Burst the sporangium. Choose where the spores land.</Prompt>
    <Segments value={surface} onChange={(v) => { setSurface(v); setBurst(false); }} options={[{ value: 'moist', label: 'Moist bread' }, { value: 'dry', label: 'Dry surface' }]} />
    <Picture {...pic(s.img)} ring={burst ? null : s.ring} maxHeight={s.maxHeight}>
      {burst && s.spores.map(([dx, dy], i) => <circle key={i} cx={s.ring.cx + dx * k} cy={s.ring.cy + dy * k} r={7} fill="#2d2a26" stroke="#fff" strokeWidth={2.5} pointerEvents="none" />)}
      {burst && k >= 1 && grows && s.spores.filter((_, i) => i % 3 === 0).map(([dx, dy], i) => <path key={i} d={`M${s.ring.cx + dx} ${s.ring.cy + dy} q 18 -24 4 -50 q -10 -18 6 -34`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" pointerEvents="none" />)}
    </Picture>
    <Row><Button onClick={() => setBurst(true)} disabled={burst}>Burst sporangium</Button><Button ghost onClick={() => setBurst(false)}>Reset</Button></Row>
    {!burst ? <Caption term="Sporangium">The blob at the top of the stalk is a sporangium. It is full of spores.</Caption>
      : k < 1 ? <Caption term="Spores released">Spores are tiny and light. They spread through the air.</Caption>
      : grows ? <Caption term="Spores grow">On a moist surface the thick-walled spores begin to grow into new Rhizopus threads.</Caption>
      : <Caption tone="warn" term="Spores wait">On a dry surface the thick walls protect the spores. They do not grow until they reach a moist surface.</Caption>}
  </>;
}

const CUSTOM = { dna: DnaCopyStep, heat: HeatStep, cut: CutStep, pollen: PollenStep, tube: TubeStep, growth: GrowthStep, sort: SortStep, cycle: CycleStep, methods: MethodsStep, sequence: SequenceStep, chromosomes: ChromosomeStep, spores: SporeStep };

/* ---------------- Lessons: one per NCERT topic ---------------- */

const L = (section, title, steps) => ({ section, title, steps });

const LESSONS = {
  'organism-reproduction': L('7.1 Do organisms create exact copies?', 'DNA copying and variation', [
    { id: 'dna', title: 'DNA holds the body design', kind: 'zoom', kicker: 'Explore', img: IMG.dna, prompt: 'Tap a part to zoom in.', parts: [
      { id: 'helix', label: 'Double helix', term: 'DNA', text: 'DNA in the nucleus carries the information for making proteins. These proteins build the body design of the organism.' },
      { id: 'pairs', label: 'Base pairs', zoom: { x: 540, y: 420, w: 460, h: 420 }, ring: { cx: 770, cy: 630, rx: 225, ry: 200 }, term: 'Base pairs', text: 'The two strands are held by pairs of bases: T with A and C with G. Their order is the information that is copied.' },
      { id: 'strand', label: 'Strands', zoom: { x: 0, y: 100, w: 480, h: 720 }, ring: { cx: 240, cy: 460, rx: 230, ry: 350 }, term: 'Two strands', text: 'The two strands wind around each other. Each strand can be used to make a copy.' },
    ] },
    { id: 'copy', title: 'Copy the DNA', kind: 'dna', img: IMG.dna, zoom: { x: 540, y: 420, w: 460, h: 420 } },
    { id: 'divide', title: 'One cell becomes two', kind: 'zoom', kicker: 'Observe', img: IMG.ecoli, prompt: 'Find the bacterium that is dividing.', parts: [
      { id: 'all', label: 'Bacteria', term: 'Bacteria', text: 'These rod-shaped bacteria were photographed with an electron microscope.' },
      { id: 'div', label: 'Dividing cell', zoom: { x: 120, y: 120, w: 460, h: 360 }, ring: { cx: 318, cy: 302, rx: 60, ry: 70 }, term: 'Cell division', text: 'After DNA copying, extra cell apparatus is made and the cell splits. Each new cell gets one DNA copy, so the two cells are similar but may not be identical.' },
    ] },
  ]),

  'importance-of-variation': L('7.1.1 The importance of variation', 'Variation helps a species survive', [
    { id: 'niche', title: 'A population in its niche', kind: 'choice', kicker: 'Predict', img: IMG.ecoli, prompt: 'Bacteria live in temperate water. Global warming heats the water. What happens if all the bacteria are exactly alike?',
      choices: [{ value: 'all', label: 'They all die together' }, { value: 'some', label: 'Some survive', why: 'If every bacterium is the same, none of them can tolerate more heat than the others.' }, { value: 'none', label: 'Nothing changes', why: 'A drastic change in the niche can wipe out a population that is suited only to the old conditions.' }],
      answer: 'all', intro: { term: 'Niche', text: 'A population fills a well-defined place, or niche, in the ecosystem.' }, result: { term: 'Wiped out', text: 'A population with no variation can be wiped out when its niche changes drastically.' } },
    { id: 'heat', title: 'Warm the water', kind: 'heat', img: IMG.ecoli, r: 26, spots: [
      { x: 260, y: 150 }, { x: 600, y: 95 }, { x: 880, y: 40 }, { x: 95, y: 330 }, { x: 410, y: 345 }, { x: 570, y: 235 }, { x: 840, y: 250 }, { x: 960, y: 300 },
      { x: 200, y: 530 }, { x: 480, y: 520 }, { x: 760, y: 470 }, { x: 640, y: 600 }, { x: 330, y: 690 }, { x: 530, y: 650 }, { x: 860, y: 620 }, { x: 120, y: 640 },
    ] },
    { id: 'survive', title: 'Good for the species', kind: 'choice', kicker: 'Think', img: IMG.ecoli, prompt: 'Variation saved a few bacteria. Who does variation help the most?',
      choices: [{ value: 'species', label: 'The species, over time' }, { value: 'each', label: 'Every individual bacterium', why: 'Most individuals still died. Variation does not protect every individual.' }],
      answer: 'species', reveal: { zoom: { x: 480, y: 400, w: 380, h: 320 }, ring: { cx: 640, cy: 590, rx: 90, ry: 60 } },
      intro: { term: 'Survivors', text: 'The heat-resistant variants survive and grow further.' }, result: { term: 'Variation and survival', text: 'Variation is useful for the survival of species over time, but not necessarily for each individual.' } },
  ]),

  'asexual-reproduction': L('7.2 Modes of reproduction used by single organisms', 'Yeast and bread mould', [
    { id: 'yeast', title: 'Activity 7.1: yeast in sugar solution', kind: 'tap', kicker: 'Observe', img: IMG.yeast, prompt: 'Yeast grew in sugar solution. Tap the small buds.', parts: [
      { id: 'b1', label: 'Bud 1', x: 580, y: 340, w: 100, h: 100, text: 'A small bud is growing out of the parent yeast cell.' },
      { id: 'b2', label: 'Bud 2', x: 495, y: 705, w: 85, h: 85, text: 'Another bud. It will separate and grow further.' },
    ], intro: { term: 'Yeast under a microscope', text: 'A drop of yeast culture after 1 or 2 hours in warm sugar solution.' }, done: { term: 'Budding', text: 'Yeast puts out small buds that separate and grow further. One parent is enough.' } },
    { id: 'mould', title: 'Activity 7.2: bread mould', kind: 'zoom', kicker: 'Observe', img: IMG.bread, prompt: 'A slice of wet bread was kept in a cool, moist, dark place. Tap to zoom in.', parts: [
      { id: 'slice', label: 'Bread', term: 'After a week', text: 'Patches of mould have grown all over the moist bread.' },
      ...BREAD_ZOOM,
    ] },
    { id: 'compare', title: 'Compare yeast and mould', kind: 'choice', kicker: 'Think', img: IMG.rhizopus, prompt: 'What is the same about how yeast and bread mould made new individuals?',
      choices: [{ value: 'one', label: 'Each needed only one parent' }, { value: 'two', label: 'Each needed two parents', why: 'One yeast cell buds by itself, and one mould spore grows by itself.' }, { value: 'seed', label: 'Both made seeds', why: 'Only flowering plants make seeds. Yeast makes buds and mould makes spores.' }],
      answer: 'one', intro: { term: 'Body design', text: 'The way an organism reproduces depends on its body design.' }, result: { term: 'Asexual reproduction', text: 'New individuals come from a single parent. Yeast buds; the mould forms spores in sporangia like this one.' } },
  ]),

  fission: L('7.2.1 Fission', 'Fission in single-celled organisms', [
    { id: 'amoeba', title: 'Activity 7.3: look at Amoeba', kind: 'tap', kicker: 'Explore', img: IMG.amoeba2, prompt: 'Tap the parts of the Amoeba.', parts: [
      { id: 'nucleus', label: 'Nucleus', x: 470, y: 295, w: 85, h: 80, text: 'Holds the DNA. It is copied and divided first when the cell divides.' },
      { id: 'cv', label: 'Contractile vacuole', x: 175, y: 500, w: 70, h: 70, text: 'Collects and pushes out extra water.' },
      { id: 'pseudo', label: 'Pseudopodium', x: 760, y: 85, w: 130, h: 120, text: 'A finger-like projection. Amoeba moves and takes in food with it.' },
      { id: 'food', label: 'Food vacuole', x: 245, y: 470, w: 120, h: 70, text: 'Food (here two small algae) is digested inside.' },
    ], intro: { term: 'Amoeba', text: 'A single-celled organism. The whole cell is the organism.' }, done: { term: 'One cell', text: 'When this one cell divides, it makes two new individuals.' } },
    FISSION_STAGES,
    { id: 'plane', title: 'Amoeba and Leishmania', kind: 'choice', kicker: 'Think', img: IMG.amoeba2, prompt: 'Amoeba can split in any plane. Leishmania has a whip-like structure at one end. How does Leishmania split?',
      choices: [{ value: 'definite', label: 'In a definite orientation to that structure' }, { value: 'any', label: 'In any plane, like Amoeba', why: 'Leishmania has more organisation in its body, so it divides in a fixed orientation.' }, { value: 'many', label: 'Into many cells at once', why: 'That is multiple fission, seen in Plasmodium.' }],
      answer: 'definite', intro: { term: 'Binary fission', text: 'Many bacteria and protozoa simply split into two equal halves.' }, result: { term: 'Definite plane', text: 'Leishmania (which causes kala-azar) divides by binary fission in a definite orientation to its whip-like structure.' } },
    PLASMODIUM_STEP,
  ]),

  fragmentation: L('7.2.2 Fragmentation', 'Spirogyra breaks into pieces', [
    { id: 'look', title: 'Activity 7.4: Spirogyra filament', kind: 'zoom', kicker: 'Explore', img: IMG.spirogyra, prompt: 'Tap a part to zoom in.', parts: SPIRO_ZOOM },
    { id: 'break', title: 'Break the filament', kind: 'cut', img: IMG.spirogyra, prompt: 'Tap the dashed lines to break the filament.', ...SPIRO_CUT,
      intro: { term: 'A mature filament', text: 'On maturing, Spirogyra simply breaks up into smaller pieces.' },
      result: { term: (n) => `${n} fragments`, text: (n) => `Each of the ${n} pieces has the same kind of cells, so each fragment can grow into a new filament.` } },
    { id: 'why', title: 'Why can Spirogyra do this?', kind: 'choice', kicker: 'Think', img: IMG.spirogyra, prompt: 'Why can a complex animal not reproduce by breaking into pieces, cell by cell?',
      choices: [{ value: 'organs', label: 'Its cells form tissues and organs at fixed places' }, { value: 'size', label: 'It is too big to break', why: 'Size is not the reason. Organisation is.' }, { value: 'water', label: 'It does not live in water', why: 'Many complex animals live in water too.' }],
      answer: 'organs', intro: { term: 'Simple body', text: 'All the cells of a Spirogyra filament are alike.' }, result: { term: 'Organised bodies', text: 'In complex organisms, specialised cells form tissues and organs at definite positions. Cell-by-cell division would be impractical.' } },
  ]),

  regeneration: L('7.2.3 Regeneration', 'Planaria regrows from pieces', [
    { id: 'look', title: 'Meet Planaria', kind: 'tap', kicker: 'Explore', img: IMG.planaria, prompt: 'Tap the parts of the flatworm.', parts: [
      { id: 'head', label: 'Head with eyespots', x: 740, y: 570, w: 170, h: 150, text: 'The two dark eyespots are at the head end.' },
      { id: 'body', label: 'Body', x: 380, y: 260, w: 220, h: 180, text: 'The flat body is made of many kinds of cells and tissues.' },
      { id: 'tail', label: 'Tail', x: 70, y: 50, w: 170, h: 150, text: 'The tail end.' },
    ], intro: { term: 'Planaria', text: 'A simple flatworm that lives in fresh water.' }, done: { term: 'Fully differentiated', text: 'Planaria has many cell types, yet it can regrow lost parts.' } },
    { id: 'cut', title: 'Cut it into pieces', kind: 'cut', img: IMG.planaria, prompt: 'Tap the dashed lines to cut the Planaria.', ...PLANARIA_CUT,
      intro: { term: 'Regeneration', text: 'If Planaria is cut into pieces, many of the pieces grow into separate individuals.' },
      result: { term: (n) => `${n} pieces, ${n} new worms`, text: (n, pieces) => `${pieces.filter((p) => p.regrowsHead).length} of the ${n} pieces must regrow a head and ${pieces.filter((p) => p.regrowsTail).length} must regrow a tail. Specialised cells divide and develop into the missing tissues.` } },
    { id: 'notrep', title: 'Is regeneration reproduction?', kind: 'choice', kicker: 'Think', img: IMG.planaria, prompt: 'Planaria regrows from pieces. Is regeneration the same as reproduction?',
      choices: [{ value: 'no', label: 'No. Organisms do not depend on being cut up' }, { value: 'yes', label: 'Yes. It always makes new individuals', why: 'It can make new individuals, but most organisms do not normally reproduce by being cut.' }],
      answer: 'no', intro: { term: 'Development', text: 'Cells change in an organised sequence to form new tissues. This is called development.' }, result: { term: 'Not reproduction', text: 'Regeneration is not the same as reproduction, since most organisms would not normally depend on being cut up to reproduce.' } },
  ]),

  budding: L('7.2.4 Budding', 'Hydra and yeast grow buds', [
    { id: 'hydra', title: 'Hydra with a bud', kind: 'tap', kicker: 'Explore', img: IMG.hydra, prompt: 'Tap the parts of the Hydra.', parts: HYDRA_PARTS,
      intro: { term: 'Hydra', text: 'A small freshwater animal with tentacles around its mouth.' }, done: { term: 'Budding', text: 'A bud develops as an outgrowth due to repeated cell division at one specific site.' } },
    HYDRA_STAGES,
    { id: 'yeast', title: 'Yeast buds too', kind: 'count', img: IMG.yeast, prompt: 'Count the buds on the yeast cells.', r: 50,
      items: [{ x: 627, y: 392 }, { x: 538, y: 748 }], button: 'Count next bud',
      intro: { term: 'Yeast', text: 'Yeast is a single-celled fungus.' }, done: { term: '2 buds', text: 'Small buds form on the yeast cells. They separate and grow into new yeast cells.' } },
  ]),

  'vegetative-propagation': L('7.2.5 Vegetative propagation', 'New plants from roots, stems and leaves', VEG_STEPS),

  'spore-formation': L('7.2.6 Spore formation', 'Spores of bread mould', SPORE_STEPS),

  'sexual-reproduction': L('7.3 Sexual reproduction', 'Two parents, two kinds of germ-cell', [
    { id: 'two', title: 'Both sexes are needed', kind: 'choice', kicker: 'Think', img: IMG.spermEgg, prompt: 'Bulls alone cannot produce calves. Hens alone cannot produce chicks. What is needed?',
      choices: [{ value: 'both', label: 'A male and a female' }, { value: 'one', label: 'One parent is enough', why: 'That is asexual reproduction. Cows and hens need both sexes.' }],
      answer: 'both', intro: { term: 'Sexual reproduction', text: 'Some modes of reproduction depend on two individuals.' }, result: { term: 'Two individuals', text: 'Germ-cells from two individuals, a male and a female, must join to create a new generation.' } },
    { id: 'gametes', title: 'Two kinds of germ-cell', kind: 'tap', kicker: 'Explore', img: IMG.spermEgg, prompt: 'Tap the two germ-cells.', parts: [
      { id: 'sperm', label: 'Male gamete', x: 120, y: 165, w: 60, h: 70, term: 'Male gamete (sperm)', text: 'Small and motile. Its long tail helps it move towards the female germ-cell.' },
      { id: 'egg', label: 'Female gamete', x: 250, y: 140, w: 135, h: 120, term: 'Female gamete (egg)', text: 'Large, because it contains the food stores for the growing zygote.' },
    ], intro: { term: 'Germ-cells', text: 'In complex organisms the two germ-cells are different.' }, done: { term: 'Specialised gametes', text: 'One is large with stored food (female). The other is small and motile (male).' } },
    { id: 'zygote', title: 'Fusion makes a zygote', kind: 'chromosomes', img: IMG.spermEgg },
  ]),

  'why-sexual-reproduction': L('7.3.1 Why the sexual mode of reproduction?', 'Combining variations', WHY_STEPS),

  'sexual-reproduction-flowering-plants': L('7.3.2 Sexual reproduction in flowering plants', 'Flower, pollen and seed', FLOWER_STEPS),

  'human-reproduction': L('7.3.3 Reproduction in human beings', 'Puberty', PUBERTY_STEPS),

  'male-reproductive-system': L('7.3.3 (a) Male reproductive system', 'Male reproductive system', MALE_STEPS),

  'female-reproductive-system': L('7.3.3 (b) Female reproductive system', 'Female reproductive system', [
    { id: 'parts', title: 'Organs of the system', kind: 'tap', kicker: 'Explore', img: IMG.female, prompt: 'Tap each organ.', zoomAll: FEMALE_ZOOM, parts: FEMALE_TAP,
      intro: { term: 'Female reproductive system', text: 'It makes eggs and carries the baby during its development.' }, done: { term: 'All organs found', text: 'Ovaries, oviducts, uterus, cervix and vagina work together.' } },
    { id: 'egg', title: 'Journey of the egg', kind: 'order', kicker: 'Try', img: IMG.female, color: '#7b4fd0', prompt: 'Tap the organs in the order the egg passes through them.', zoom: FEMALE_ZOOM,
      order: EGG_PATH.map((id) => FEMALE_ORDER[id]), intro: { term: 'Start', text: 'One egg is produced every month by one of the ovaries.' },
      done: { term: 'Fertilisation in the oviduct', text: 'The egg moves down the oviduct towards the uterus. If it meets a sperm in the oviduct, it is fertilised.' } },
    { id: 'sperm', title: 'Sperms meet the egg', kind: 'order', kicker: 'Try', img: IMG.female, color: '#287fd1', prompt: 'Sperms enter through the vagina. Tap the path they take to reach the egg.', zoom: FEMALE_ZOOM,
      order: SPERM_PATH_FEMALE.map((id) => FEMALE_ORDER[id]), intro: { term: 'Start', text: 'Sperms enter through the vaginal passage.' },
      done: { term: 'Zygote', text: 'The fertilised egg (zygote) divides to form a ball of cells, the embryo. It is implanted in the uterus lining.' } },
    PLACENTA_STEP,
  ]),

  'unfertilised-egg': L('7.3.3 (c) What happens when the egg is not fertilised?', 'The monthly cycle', [
    { id: 'parts', title: 'Ovary and uterus each month', kind: 'zoom', kicker: 'Explore', img: IMG.cycle, prompt: 'Tap a row to zoom in.', parts: [
      { id: 'all', label: 'Whole cycle', term: 'About 28 days', text: 'This cycle takes place roughly every month.' },
      { id: 'ovary', label: 'Ovary', zoom: { x: 300, y: 510, w: 690, h: 150 }, ring: { cx: 640, cy: 540, rx: 50, ry: 45 }, term: 'Egg released', text: 'In the middle of the cycle an ovary releases one egg (ovum). It lives for about one day.' },
      { id: 'uterus', label: 'Uterus lining', zoom: { x: 300, y: 690, w: 690, h: 200 }, ring: { cx: 900, cy: 790, rx: 60, ry: 80 }, term: 'Lining', text: 'The pink lining of the uterus grows thick and spongy, ready to receive a fertilised egg.' },
    ] },
    { id: 'days', title: 'Slide through a month', kind: 'cycle', img: IMG.cycle, zoom: { x: 0, y: 500, w: 1000, h: 460 }, track: { x0: 315, x1: 972, y0: 700, y1: 890 } },
    { id: 'why', title: 'Why does the lining break down?', kind: 'choice', kicker: 'Think', img: IMG.cycle, zoom: { x: 300, y: 690, w: 690, h: 270 }, prompt: 'The egg was not fertilised. Why does the thick lining break down?',
      choices: [{ value: 'notneeded', label: 'It is not needed to nourish an embryo' }, { value: 'old', label: 'It is too old to stay', why: 'The lining is made new every month for one purpose: to nourish an embryo.' }, { value: 'egg', label: 'It turns into a new egg', why: 'Eggs are made in the ovaries, not in the uterus.' }],
      answer: 'notneeded', reveal: { zoom: { x: 300, y: 690, w: 300, h: 270 }, ring: { cx: 378, cy: 800, rx: 60, ry: 90 } },
      intro: { term: 'Thick lining', text: 'The lining would be needed if fertilisation had taken place.' }, result: { term: 'Menstruation', text: 'The lining slowly breaks and comes out through the vagina as blood and mucous. It usually lasts about two to eight days.' } },
  ]),

  'reproductive-health': L('7.3.3 (d) Reproductive health', 'Reproductive health', HEALTH_STEPS),
};

/* ---------------- Quick checks ---------------- */

const CHECKS = {
  'organism-reproduction': { question: 'Why are the two cells made by division similar but not always identical?', choices: [{ value: 'copy', label: 'DNA copying is not perfectly accurate' }, { value: 'food', label: 'One cell gets more food' }, { value: 'size', label: 'The cells are different sizes' }], answer: 'copy', explanation: 'The biochemical reactions that copy DNA make small errors, so copies are similar but may differ slightly. Too many changes and the new DNA cannot work with the cell apparatus it inherits.' },
  'importance-of-variation': { question: 'The pond water heats up. Which population is more likely to survive?', choices: [{ value: 'varied', label: 'One with variation among its bacteria' }, { value: 'same', label: 'One where all bacteria are identical' }, { value: 'equal', label: 'Both are equally likely' }], answer: 'varied', explanation: 'If a few variants can tolerate heat, they survive and grow further. With no variation, all bacteria die together. Variation helps species survive over time.' },
  'asexual-reproduction': { question: 'In Activity 7.1, how does yeast reproduce in the sugar solution?', choices: [{ value: 'bud', label: 'By budding' }, { value: 'spore', label: 'By spores' }, { value: 'frag', label: 'By fragmentation' }], answer: 'bud', explanation: 'A small bud grows out of the yeast cell and separates. This is budding, an asexual mode with a single parent.' },
  'fission': { question: 'How is fission in Leishmania different from fission in Amoeba?', choices: [{ value: 'plane', label: 'Leishmania splits in a definite plane' }, { value: 'many', label: 'Leishmania makes many cells at once' }, { value: 'two', label: 'Leishmania needs two parents' }], answer: 'plane', explanation: 'Amoeba can split in any plane. Leishmania has a whip-like structure at one end and splits lengthwise in a definite orientation. Plasmodium shows multiple fission.' },
  'fragmentation': { question: 'Why can a piece of Spirogyra grow into a new filament?', choices: [{ value: 'simple', label: 'It is a simple organism; each piece can divide and grow' }, { value: 'organs', label: 'Each piece has special reproductive organs' }, { value: 'seed', label: 'Each piece forms a seed' }], answer: 'simple', explanation: 'In simple multicellular organisms like Spirogyra, the filament breaks into small pieces, and each piece grows into a new individual.' },
  'regeneration': { question: 'A Planaria is cut into 3 pieces. What happens?', choices: [{ value: 'three', label: 'Each piece grows into a complete Planaria' }, { value: 'head', label: 'Only the head piece survives' }, { value: 'none', label: 'None of the pieces survive' }], answer: 'three', explanation: 'Planaria can regenerate: specialised cells in each piece divide and develop into the missing tissues and organs.' },
  'budding': { question: 'In Hydra, where does the new individual come from?', choices: [{ value: 'bud', label: 'A bud grown by repeated cell division at one site' }, { value: 'egg', label: 'A fertilised egg' }, { value: 'spore', label: 'A spore in a sporangium' }], answer: 'bud', explanation: 'A bud develops as an outgrowth due to repeated cell division at one specific site. It grows into a tiny individual and detaches when mature.' },
  'vegetative-propagation': { question: 'Which potato pieces gave rise to new shoots and roots?', choices: [{ value: 'bud', label: 'Only pieces with a bud (eye)' }, { value: 'big', label: 'Only the biggest pieces' }, { value: 'all', label: 'All pieces' }], answer: 'bud', explanation: 'New shoots and roots grow from the buds (eyes) in the notches. A piece with no bud does not sprout. Bryophyllum leaf buds grow into plantlets in the same way.' },
  'spore-formation': { question: 'Why did the dry bread not grow mould?', choices: [{ value: 'moist', label: 'Spores begin to grow only on a moist surface' }, { value: 'light', label: 'Mould needs bright light' }, { value: 'none', label: 'Dry bread has no food in it' }], answer: 'moist', explanation: 'Rhizopus spores have thick protective walls. They start to grow only when they come into contact with another moist surface.' },
  'why-sexual-reproduction': { question: 'Why do germ cells carry only half the chromosomes of a body cell?', choices: [{ value: 'restore', label: 'So that fertilisation restores the original number' }, { value: 'small', label: 'So that germ cells are smaller' }, { value: 'fast', label: 'So that they divide faster' }], answer: 'restore', explanation: 'Germ cells are made by meiosis and have half the DNA. When two fuse, the zygote has the full number again. Without halving, the DNA would double every generation.' },
  'sexual-reproduction-flowering-plants': { question: 'After fertilisation, what does the ovule become?', choices: [{ value: 'seed', label: 'A seed' }, { value: 'fruit', label: 'A fruit' }, { value: 'petal', label: 'A new petal' }], answer: 'seed', explanation: 'The zygote grows into an embryo, the ovule develops a tough coat and becomes a seed, and the ovary ripens into a fruit.' },
  'human-reproduction': { question: 'What happens during puberty?', choices: [{ value: 'mature', label: 'Body growth slows and reproductive tissues begin to mature' }, { value: 'faster', label: 'Body growth becomes faster than ever' }, { value: 'nothing', label: 'Only height changes' }], answer: 'mature', explanation: 'As general body growth slows down, reproductive tissues begin to mature. This period is called puberty.' },
  'male-reproductive-system': { question: 'Why are the testes located outside the abdominal cavity?', choices: [{ value: 'cool', label: 'Sperm formation needs a lower temperature' }, { value: 'space', label: 'There is no space inside' }, { value: 'urine', label: 'To store urine' }], answer: 'cool', explanation: 'The testes lie in the scrotum, outside the abdominal cavity, because sperm formation requires a lower temperature than the normal body temperature.' },
  'female-reproductive-system': { question: 'Where does fertilisation take place in the human female?', choices: [{ value: 'oviduct', label: 'In the oviduct (fallopian tube)' }, { value: 'uterus', label: 'In the uterus' }, { value: 'ovary', label: 'In the ovary' }], answer: 'oviduct', explanation: 'The egg is carried from the ovary into the oviduct. Sperms travel up into the oviduct, where they may meet the egg. The zygote then implants in the uterus lining.' },
  'unfertilised-egg': { question: 'What happens to the uterus lining when the egg is not fertilised?', choices: [{ value: 'breaks', label: 'It slowly breaks down and comes out as blood and mucus' }, { value: 'stays', label: 'It stays thick forever' }, { value: 'egg', label: 'It forms a new egg' }], answer: 'breaks', explanation: 'The lining thickens each month to receive a zygote. If no fertilisation happens, it breaks down and comes out through the vagina: menstruation. It lasts about two to eight days.' },
  'reproductive-health': { question: 'Which method also helps protect against sexually transmitted diseases?', choices: [{ value: 'condom', label: 'Condom' }, { value: 'pill', label: 'Oral pills' }, { value: 'copper', label: 'Copper-T' }], answer: 'condom', explanation: 'Condoms are a mechanical barrier: they stop sperms reaching the egg and also help prevent the transmission of infections such as gonorrhoea, syphilis, warts and HIV-AIDS.' },
  'sexual-reproduction': { question: 'Which germ-cell is called the male gamete?', choices: [{ value: 'motile', label: 'The small, motile germ-cell' }, { value: 'food', label: 'The large germ-cell with food stores' }, { value: 'both', label: 'Both germ-cells equally' }], answer: 'motile', explanation: 'In complex organisms one germ-cell is large and contains food stores (female gamete) while the other is smaller and motile (male gamete).' },
};

const usedFiles = (lesson) => new Set(lesson.steps.flatMap((s) => [s.img, ...(s.stages || []).map((x) => x.img)]).filter(Boolean).map((i) => i.file));

function TopicLesson({ lesson }) {
  const [step, setStep] = useState(lesson.steps[0].id);
  const s = lesson.steps.find((x) => x.id === step) || lesson.steps[0];
  const Step = KINDS[s.kind] || CUSTOM[s.kind];
  const files = usedFiles(lesson);
  return <Lesson section={lesson.section} title={lesson.title} steps={lesson.steps} step={s.id} onStep={setStep} credits={credits.filter((c) => files.has(c.file))}>
    <Step key={s.id} s={s} />
  </Lesson>;
}

export default function ReproductionLab({ topicId, onSimulationActivity }) {
  const id = LESSONS[topicId] ? topicId : 'organism-reproduction';
  return <div className="repro-lab">
    <TopicLesson key={id} lesson={LESSONS[id]} />
    <SimulationCheck key={`check-${id}`} topicId={id} onActivity={onSimulationActivity} {...CHECKS[id]} />
  </div>;
}
