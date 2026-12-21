import React, { useState } from 'react';
import { TopicLesson, Tag } from './MetalsLab.jsx';
import { Picture, Caption, Button, Row } from '../lesson/LessonKit.jsx';
import './CarbonLab.css';
import * as C from './carbonModel.js';
import credits from '../assets/carbon/credits.json';
import methaneSrc from '../assets/carbon/methane.webp';
import ethaneSrc from '../assets/carbon/ethane.webp';
import etheneSrc from '../assets/carbon/ethene.webp';
import ethyneSrc from '../assets/carbon/ethyne.webp';
import propaneSrc from '../assets/carbon/propane.webp';
import butaneSrc from '../assets/carbon/butane.webp';
import isobutaneSrc from '../assets/carbon/isobutane.webp';
import cyclohexaneSrc from '../assets/carbon/cyclohexane.webp';
import benzeneSrc from '../assets/carbon/benzene.webp';
import ethanolSrc from '../assets/carbon/ethanol.webp';
import acidSrc from '../assets/carbon/ethanoic-acid.webp';
import esterSrc from '../assets/carbon/ethyl-ethanoate.webp';
import chloromethaneSrc from '../assets/carbon/chloromethane.webp';
import propanoneSrc from '../assets/carbon/propanone.webp';
import fullereneSrc from '../assets/carbon/fullerene.webp';
import graphiteSrc from '../assets/carbon/graphite-layers.webp';
import diamondSrc from '../assets/carbon/diamond-structure.webp';
import allotropesSrc from '../assets/metals/diamond-graphite.webp';
import flamesSrc from '../assets/carbon/bunsen-flames.webp';
import permanganateSrc from '../assets/carbon/permanganate.webp';
import oilSrc from '../assets/carbon/vegetable-oil.webp';
import gheeSrc from '../assets/carbon/ghee.webp';
import vinegarSrc from '../assets/carbon/vinegar.webp';
import micelleSrc from '../assets/carbon/micelle.webp';
import tubesSrc from '../assets/metals/rack.webp';

// Pixel sizes of each image and overlay coordinates measured on it.
const IMG_SIZES = {
  methane: { w: 1000, h: 1008 }, ethane: { w: 1000, h: 744 }, ethene: { w: 1000, h: 828 },
  ethyne: { w: 960, h: 264, bondZoom: { x: 240, y: 0, w: 480, h: 264 }, bondRing: { cx: 480, cy: 132, rx: 90, ry: 50 } },
  propane: { w: 960, h: 610 }, butane: { w: 1000, h: 542 }, isobutane: { w: 1000, h: 1100 }, cyclohexane: { w: 1000, h: 854 }, benzene: { w: 1000, h: 864 },
  ethanol: { w: 1000, h: 686 }, acid: { w: 1000, h: 742 }, ester: { w: 1000, h: 532 }, chloromethane: { w: 1000, h: 822 },
  propanone: { w: 960, h: 752, groupRing: { cx: 500, cy: 220, rx: 110, ry: 190 } },
  fullerene: { w: 1000, h: 1042 }, graphite: { w: 1000, h: 590 }, diamond: { w: 960, h: 946 },
  allotropes: { w: 961, h: 562, graphiteZoom: { x: 30, y: 40, w: 520, h: 490 }, graphiteRing: { cx: 290, cy: 290, rx: 270, ry: 250 }, diamondZoom: { x: 560, y: 290, w: 300, h: 240 }, diamondRing: { cx: 718, cy: 410, rx: 115, ry: 105 } },
  flames: { w: 960, h: 864, zones: [{ label: 'Air hole closed', ring: { cx: 130, cy: 420, rx: 95, ry: 390 }, term: 'Yellow, sooty flame', text: 'With the air hole closed, the gas burns incompletely. Unburnt carbon glows yellow and forms soot.' }, { label: 'Air hole open', ring: { cx: 745, cy: 600, rx: 95, ry: 230 }, term: 'Clean blue flame', text: 'With enough air, the gas burns completely to carbon dioxide and water: a hot, clean blue flame.' }] },
  permanganate: { w: 960, h: 838, liquid: { tagX: 480, tagY: 60 } },
  oil: { w: 960, h: 640 }, ghee: { w: 960, h: 960 }, vinegar: { w: 960, h: 960 },
  micelle: { w: 960, h: 680,
    parts: [
      { id: 'head', label: 'Ionic end', tag: false, x: 450, y: 75, w: 115, h: 110, term: 'Ionic end (hydrophilic)', text: 'This end is attracted to water, so it faces out into the water.' },
      { id: 'tail', label: 'Carbon chain', tag: false, x: 320, y: 410, w: 160, h: 110, term: 'Carbon chain (hydrophobic)', text: 'The long hydrocarbon chain does not dissolve in water. It dissolves in oil and points to the centre.' },
    ],
    targets: [{ id: 'core', x: 235, y: 205, w: 190, h: 190, label: 'centre' }, { id: 'out', x: 680, y: 410, w: 220, h: 130 }],
    oilStart: { x: 20, y: 535, size: 90 } },
  tubes: { w: 960, h: 764 },
};

// Images are ball-and-stick models (Ben Mills, public domain), photos and an English micelle diagram.
const I = (src, key, alt) => ({ src, alt, ...IMG_SIZES[key] });
const IMG = {
  methane: I(methaneSrc, 'methane', 'Ball-and-stick model of methane, CH₄'),
  ethane: I(ethaneSrc, 'ethane', 'Ball-and-stick model of ethane, C₂H₆'),
  ethene: I(etheneSrc, 'ethene', 'Ball-and-stick model of ethene, C₂H₄, with a double bond'),
  ethyne: I(ethyneSrc, 'ethyne', 'Ball-and-stick model of ethyne, C₂H₂, with a triple bond'),
  propane: I(propaneSrc, 'propane', 'Ball-and-stick model of propane, C₃H₈'),
  butane: I(butaneSrc, 'butane', 'Ball-and-stick model of butane, a straight chain of four carbons'),
  isobutane: I(isobutaneSrc, 'isobutane', 'Ball-and-stick model of isobutane, a branched chain of four carbons'),
  cyclohexane: I(cyclohexaneSrc, 'cyclohexane', 'Ball-and-stick model of cyclohexane, a ring of six carbons'),
  benzene: I(benzeneSrc, 'benzene', 'Ball-and-stick model of benzene, C₆H₆'),
  ethanol: I(ethanolSrc, 'ethanol', 'Ball-and-stick model of ethanol, CH₃CH₂OH'),
  acid: I(acidSrc, 'acid', 'Ball-and-stick model of ethanoic acid, CH₃COOH'),
  ester: I(esterSrc, 'ester', 'Ball-and-stick model of the ester ethyl ethanoate'),
  chloromethane: I(chloromethaneSrc, 'chloromethane', 'Ball-and-stick model of chloromethane, CH₃Cl'),
  propanone: I(propanoneSrc, 'propanone', 'Ball-and-stick model of propanone'),
  fullerene: I(fullereneSrc, 'fullerene', 'Model of buckminsterfullerene, C-60'),
  graphite: I(graphiteSrc, 'graphite', 'Layers of carbon atoms in graphite'),
  diamond: I(diamondSrc, 'diamond', 'Structure of diamond: each carbon bonded to four others'),
  allotropes: I(allotropesSrc, 'allotropes', 'Photo of a diamond and a piece of graphite'),
  flames: I(flamesSrc, 'flames', 'Photo of four Bunsen burner flames, from air hole closed (1) to fully open (4)'),
  permanganate: I(permanganateSrc, 'permanganate', 'Photo of dark purple potassium permanganate crystals'),
  oil: I(oilSrc, 'oil', 'Photo of bottles of vegetable oil'),
  ghee: I(gheeSrc, 'ghee', 'Photo of ghee, a fat, melting in a pan'),
  vinegar: I(vinegarSrc, 'vinegar', 'Photo of a bowl of rice vinegar'),
  micelle: I(micelleSrc, 'micelle', 'Diagram of a soap micelle'),
  tubes: I(tubesSrc, 'tubes', 'Photo of two test tubes in a rack'),
};

// Slider position (0–100 over 10 minutes) where the ester can first be smelt.
const ESTER_SMELL_AT = Math.ceil(-2.5 * Math.log(1 - C.ESTER_SMELL_THRESHOLD / 0.67) * 10);

const dot = (x, y, fill, r = 17) => <circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth={r / 4} />;
const pairIcon = (x, y, s) => <g>{dot(x + s * 0.32, y + s * 0.42, '#2f5fd0', s * 0.13)}{dot(x + s * 0.68, y + s * 0.42, '#d0342c', s * 0.13)}</g>;
const atom = (id, label, cx, cy, r, text, extra = {}) => ({ id, label, x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, ring: { cx, cy, rx: r * 1.08, ry: r * 1.08 }, text, ...extra });
const ringAt = (cx, cy, rx, ry = rx) => ({ cx, cy, rx, ry });

/* ---------------- 4.1 covalent bond ---------------- */

const CH4_BONDS = [
  { id: 'b1', x: 470, y: 290, w: 130, h: 120 },
  { id: 'b2', x: 625, y: 445, w: 120, h: 120 },
  { id: 'b3', x: 275, y: 495, w: 130, h: 120 },
  { id: 'b4', x: 530, y: 610, w: 120, h: 120 },
].map((b) => ({ ...b, hidden: false, label: '' }));

const sharePairs = {
  type: 'drag', title: 'Share electron pairs', kicker: 'Try', prompt: <>Drag a <b>shared pair</b> onto each C–H bond. You can also tap a bond.</>,
  img: IMG.methane,
  items: [{ id: 'pair', label: 'Shared pair', short: 'pair', icon: pairIcon, x: 820, y: 40 }],
  targets: CH4_BONDS,
  judge: () => ({ ok: true, term: 'One covalent bond', text: 'Carbon gives one electron (blue) and hydrogen gives one (red). The pair is shared by both atoms.' }),
  draw: (t, r) => r && <g pointerEvents="none">{dot(t.x + t.w * 0.36, t.y + t.h / 2, '#2f5fd0')}{dot(t.x + t.w * 0.64, t.y + t.h / 2, '#d0342c')}</g>,
  countLabel: (n) => `${n} of 4 bonds`,
  intro: { term: 'Methane, CH₄', text: 'Carbon has 4 valence electrons. Each hydrogen has 1.' },
  done: { term: 'Covalent bonds', text: 'Carbon now has 8 electrons around it and each hydrogen has 2. Bonds formed by sharing electron pairs are covalent bonds.' },
};
// Electrons around carbon = its own 4 + one from each bonded hydrogen.
sharePairs.extra = (res) => { const n = Object.keys(res).length; return <Tag x={540} y={985} text={`Electrons around carbon: 4 + ${n} = ${4 + n}`} w={1000} />; };

const TOPICS = {
  'carbon-covalent-bond': {
    section: '4.1 Bonding in Carbon: The Covalent Bond', title: 'The covalent bond',
    steps: [
      {
        type: 'choice', title: 'How does carbon complete its shell?', kicker: 'Predict', prompt: <>Carbon (2, 4) has <b>4 valence electrons</b>. It needs 8.</>,
        img: IMG.methane, question: 'How does carbon reach 8 electrons in its outer shell?',
        choices: [{ value: 'lose', label: 'It loses 4 electrons' }, { value: 'gain', label: 'It gains 4 electrons' }, { value: 'share', label: 'It shares 4 electrons' }],
        answer: 'share', reveal: { term: 'Carbon shares electrons', text: 'Gaining 4 electrons or losing 4 electrons needs too much energy. So carbon shares its valence electrons with other atoms.' },
      },
      sharePairs,
      {
        type: 'zoom', title: 'Single, double and triple bonds', kicker: 'Explore', prompt: 'Tap a bond type to zoom into the bond between the two carbon atoms.',
        options: [
          { label: 'Single', img: IMG.ethane, zoom: { x: 150, y: 160, w: 700, h: 420 }, ring: ringAt(500, 372, 120, 70), term: 'Single bond: ethane, C₂H₆', text: 'The two carbon atoms share one pair of electrons.' },
          { label: 'Double', img: IMG.ethene, zoom: { x: 150, y: 220, w: 700, h: 400 }, ring: ringAt(500, 410, 115, 75), term: 'Double bond: ethene, C₂H₄', text: 'The two carbon atoms share two pairs of electrons.' },
          { label: 'Triple', img: IMG.ethyne, zoom: IMG.ethyne.bondZoom, ring: IMG.ethyne.bondRing, term: 'Triple bond: ethyne, C₂H₂', text: 'The two carbon atoms share three pairs of electrons, like the triple bond in N₂.' },
        ],
      },
      {
        type: 'choice', title: 'Properties of covalent compounds', kicker: 'Think', prompt: 'Methane is a gas at room temperature. It is made of molecules, not ions.',
        img: IMG.methane, question: 'What is true of covalent compounds like methane?',
        choices: [{ value: 'low', label: 'Low melting and boiling points; poor conductors' }, { value: 'high', label: 'High melting points; conduct when molten' }],
        answer: 'low', reveal: { term: 'Weak forces, no ions', text: 'The forces between the molecules are weak, so they melt and boil at low temperatures. No ions form, so they do not conduct electricity.' },
      },
    ],
    check: { question: 'How many electron pairs do the two nitrogen atoms in N₂ share?', choices: [{ value: '1', label: 'One pair (single bond)' }, { value: '2', label: 'Two pairs (double bond)' }, { value: '3', label: 'Three pairs (triple bond)' }], answer: '3', explanation: 'Nitrogen has 5 valence electrons and needs 3 more. Each atom gives 3 electrons, so 3 pairs are shared: a triple bond.' },
  },

  'versatile-nature-carbon': {
    section: '4.2 Versatile Nature of Carbon', title: 'Versatile nature of carbon',
    steps: [
      {
        type: 'zoom', title: 'Allotropes of carbon', kicker: 'Explore', prompt: 'Carbon exists as different forms called allotropes. Tap one.',
        options: [
          { label: 'Diamond', img: IMG.allotropes, zoom: IMG.allotropes.diamondZoom, ring: IMG.allotropes.diamondRing, term: 'Diamond', text: 'The hardest natural substance known. It does not conduct electricity.' },
          { label: 'Its structure', img: IMG.diamond, term: 'Diamond: four bonds each', text: 'Each carbon atom is bonded to four other carbon atoms, forming a rigid three-dimensional structure.' },
          { label: 'Graphite', img: IMG.allotropes, zoom: IMG.allotropes.graphiteZoom, ring: IMG.allotropes.graphiteRing, term: 'Graphite', text: 'Smooth and slippery. It is a very good conductor of electricity.' },
          { label: 'Its layers', img: IMG.graphite, term: 'Graphite: hexagonal layers', text: 'Each carbon is bonded to three others in the same plane, giving hexagonal layers. One of the bonds is a double bond.' },
          { label: 'Fullerene', img: IMG.fullerene, term: 'Fullerene, C-60', text: 'Sixty carbon atoms arranged like a football. It looked like the geodesic dome of the architect Buckminster Fuller.' },
        ],
      },
      {
        type: 'count', title: 'Catenation', kicker: 'Count', prompt: 'Count the carbon atoms linked to each other in butane.',
        img: IMG.butane, button: 'Count next carbon',
        marks: [{ x: 225, y: 335 }, { x: 405, y: 225 }, { x: 590, y: 345 }, { x: 770, y: 225 }].map((m, i) => ({ ...m, ring: ringAt(m.x, m.y, 70), term: `Carbon ${i + 1}`, text: i === 0 ? 'The chain starts here.' : `Linked to carbon ${i} by a single covalent bond.` })),
        intro: { term: 'Butane, C₄H₁₀', text: 'Black balls are carbon atoms; white balls are hydrogen atoms.' },
        done: { term: 'Catenation', text: 'Carbon atoms can link to other carbon atoms to make long chains, branches and rings. This property is catenation.' },
      },
      {
        type: 'tap', title: 'Tetravalency', kicker: 'Explore', prompt: 'Tap each atom joined to the central carbon of chloromethane.',
        img: IMG.chloromethane,
        parts: [
          atom('h1', 'Hydrogen', 195, 190, 120, 'One bond to hydrogen.', { tag: 'H' }),
          atom('h2', 'Hydrogen', 165, 520, 115, 'Another bond to hydrogen.', { tag: 'H' }),
          atom('h3', 'Hydrogen', 440, 645, 120, 'A third bond to hydrogen.', { tag: 'H' }),
          atom('cl', 'Chlorine', 825, 175, 125, 'A fourth bond, to chlorine.', { tag: 'Cl' }),
        ],
        intro: { term: 'Chloromethane, CH₃Cl', text: 'The black atom is carbon. Count its bonds.' },
        done: { term: 'Tetravalency', text: 'Carbon forms four bonds. It can bond with carbon, hydrogen, oxygen, nitrogen, sulphur, chlorine and other elements.' },
      },
      {
        type: 'choice', title: 'Why so many compounds?', kicker: 'Think', prompt: 'Millions of carbon compounds are known.',
        img: IMG.isobutane, question: 'Which two properties let carbon form so many compounds?',
        choices: [{ value: 'cat', label: 'Catenation and tetravalency' }, { value: 'ions', label: 'It forms ions easily' }, { value: 'metal', label: 'It is a shiny metal' }],
        answer: 'cat', reveal: { term: 'Catenation and tetravalency', text: 'Carbon links to itself in chains, branches and rings, and each carbon has four bonds for other atoms. Its small size makes these bonds strong and stable.' },
      },
    ],
    check: { question: 'Build butane as a straight chain, then as a branched chain. What are these two compounds called?', choices: [{ value: 'isomers', label: 'Structural isomers' }, { value: 'homologues', label: 'Members of a homologous series' }, { value: 'allotropes', label: 'Allotropes' }], answer: 'isomers', explanation: 'Both have the formula C₄H₁₀ but a different carbon skeleton, so they are structural isomers.' },
  },

  'saturated-unsaturated-carbon': {
    section: '4.2.1 Saturated and Unsaturated Carbon Compounds', title: 'Saturated and unsaturated compounds',
    steps: [
      {
        type: 'zoom', title: 'Single or double bond?', kicker: 'Explore', prompt: 'Tap a compound to zoom into its carbon–carbon bond.',
        options: [
          { label: 'Ethane', img: IMG.ethane, zoom: { x: 150, y: 160, w: 700, h: 420 }, ring: ringAt(500, 372, 120, 70), term: 'Saturated: ethane', text: 'The carbon atoms are joined by a single bond. Compounds with only single bonds between carbons are saturated.' },
          { label: 'Ethene', img: IMG.ethene, zoom: { x: 150, y: 220, w: 700, h: 400 }, ring: ringAt(500, 410, 115, 75), term: 'Unsaturated: ethene', text: 'The carbon atoms are joined by a double bond. Compounds with double or triple bonds between carbons are unsaturated.' },
        ],
      },
      {
        type: 'count', title: 'Hydrogens in ethane', kicker: 'Count', prompt: 'Count the hydrogen atoms in ethane.',
        img: IMG.ethane, button: 'Count next hydrogen',
        marks: [[360, 140], [140, 280], [265, 555], [735, 190], [860, 460], [640, 600]].map(([x, y]) => ({ x, y, term: 'Hydrogen', text: 'Each hydrogen shares one pair of electrons with a carbon.' })),
        intro: { term: 'Ethane', text: 'Two carbons joined by a single bond.' },
        done: { term: 'C₂H₆', text: 'Ethane has 6 hydrogen atoms. Each carbon uses its other three bonds for hydrogen.' },
      },
      {
        type: 'count', title: 'Hydrogens in ethene', kicker: 'Count', prompt: 'Now count the hydrogen atoms in ethene.',
        img: IMG.ethene, button: 'Count next hydrogen',
        marks: [[160, 160], [160, 665], [840, 160], [840, 665]].map(([x, y]) => ({ x, y, term: 'Hydrogen', text: 'One bond from carbon to hydrogen.' })),
        intro: { term: 'Ethene', text: 'Two carbons joined by a double bond.' },
        done: { term: 'C₂H₄', text: 'Only 4 hydrogens: each carbon uses two of its bonds for the double bond, so it has room for only two hydrogens.' },
      },
      {
        type: 'choice', title: 'Which reacts more?', kicker: 'Predict', prompt: 'Compare ethane and ethene.',
        img: IMG.ethene, question: 'Which kind of compound is more reactive?',
        choices: [{ value: 'unsat', label: 'Unsaturated, like ethene' }, { value: 'sat', label: 'Saturated, like ethane' }],
        answer: 'unsat', reveal: { term: 'Unsaturated compounds are more reactive', text: 'Saturated carbon compounds are generally not very reactive. A double or triple bond can react, for example by adding hydrogen.' },
      },
    ],
    check: { question: 'Propene has the formula C₃H₆. What does it contain?', choices: [{ value: 'double', label: 'One carbon–carbon double bond' }, { value: 'single', label: 'Only single bonds' }, { value: 'ring', label: 'A ring of three carbons only' }], answer: 'double', explanation: 'A saturated chain of 3 carbons is propane, C₃H₈. Two hydrogens fewer in an open chain means one double bond, so propene is unsaturated.' },
  },

  'carbon-chains-branches-rings': {
    section: '4.2.2 Chains, Branches and Rings', title: 'Chains, branches and rings',
    steps: [
      {
        type: 'zoom', title: 'Shapes of carbon skeletons', kicker: 'Explore', prompt: 'Tap a shape to see the carbon skeleton.',
        options: [
          { label: 'Chain', img: IMG.butane, ring: ringAt(500, 285, 380, 140), term: 'Straight chain: butane', text: 'Four carbon atoms in an unbranched chain.' },
          { label: 'Branch', img: IMG.isobutane, ring: ringAt(530, 600, 320, 330), term: 'Branched chain: isobutane', text: 'Three carbons are joined to one central carbon, so the chain has a branch.' },
          { label: 'Ring', img: IMG.cyclohexane, ring: ringAt(510, 425, 300, 230), term: 'Ring: cyclohexane, C₆H₁₂', text: 'Six carbon atoms joined in a closed ring by single bonds.' },
          { label: 'Benzene', img: IMG.benzene, ring: ringAt(500, 425, 270, 220), term: 'Benzene, C₆H₆', text: 'A ring of six carbons with alternating single and double bonds.' },
        ],
      },
      {
        type: 'count', title: 'Count the branched molecule', kicker: 'Count', prompt: 'Count the carbon atoms in the branched molecule.',
        img: IMG.isobutane, button: 'Count next carbon',
        marks: [[560, 560], [540, 265], [275, 665], [680, 780]].map(([x, y], i) => ({ x, y, ring: ringAt(x, y, 80), term: i === 0 ? 'Central carbon' : `Carbon ${i + 1}`, text: i === 0 ? 'This carbon is joined to three other carbons.' : 'Joined to the central carbon.' })),
        intro: { term: 'Isobutane', text: 'Black balls are carbon; white balls are hydrogen. There are 10 hydrogen atoms.' },
        done: { term: 'Also C₄H₁₀', text: 'Four carbons and ten hydrogens, the same formula as straight-chain butane.' },
      },
      {
        type: 'choice', title: 'Same formula, different structure', kicker: 'Think', prompt: 'Butane and isobutane both have the formula C₄H₁₀.',
        img: IMG.butane, img2: IMG.isobutane, question: 'What are compounds with the same formula but different structures called?',
        choices: [{ value: 'iso', label: 'Structural isomers' }, { value: 'homo', label: 'Homologues' }, { value: 'allo', label: 'Allotropes' }],
        answer: 'iso', reveal: { term: 'Structural isomers', text: 'Butane and isobutane have the same molecular formula but different carbon skeletons, so they are structural isomers.' },
      },
    ],
    check: { question: 'How many carbon atoms are in the ring of cyclohexane?', choices: [{ value: '6', label: 'Six' }, { value: '4', label: 'Four' }, { value: '12', label: 'Twelve' }], answer: '6', explanation: 'Cyclohexane, C₆H₁₂, is a ring of six carbon atoms joined by single bonds, each carrying two hydrogen atoms.' },
  },

  'functional-groups-carbon': {
    section: '4.2.3 Will You Be My Friend?', title: 'Functional groups',
    steps: [
      {
        type: 'tap', title: 'Find the heteroatom', kicker: 'Explore', prompt: 'Ethanol is ethane with one hydrogen replaced. Tap the atoms.',
        img: IMG.ethanol,
        parts: [
          atom('o', 'Oxygen', 655, 140, 95, 'Oxygen is a heteroatom: an atom other than carbon or hydrogen in the chain.', { tag: 'O' }),
          atom('h', 'Hydrogen on oxygen', 880, 175, 85, 'Together with the oxygen this hydrogen makes the –OH group.', { tag: 'H' }),
          atom('c1', 'Carbon', 280, 345, 90, 'Carbon atoms make the skeleton.', { tag: 'C' }),
          atom('c2', 'Carbon', 570, 370, 90, 'This carbon carries the –OH group.', { tag: 'C' }),
        ],
        intro: { term: 'Ethanol, C₂H₅OH', text: 'Black = carbon, white = hydrogen, red = oxygen.' },
        done: { term: 'Functional group –OH', text: 'The –OH group decides the chemical properties of ethanol, whatever the length of the carbon chain.' },
      },
      {
        type: 'zoom', title: 'Groups that give properties', kicker: 'Explore', prompt: 'Tap a compound to ring its functional group.',
        options: [
          { label: 'Halo –Cl', img: IMG.chloromethane, ring: ringAt(825, 175, 140), term: 'Halo group: chloromethane', text: 'Chlorine replaces one hydrogen of methane.' },
          { label: 'Alcohol –OH', img: IMG.ethanol, ring: ringAt(765, 160, 210, 120), term: 'Alcohol: ethanol', text: 'The –OH group makes the compound an alcohol.' },
          { label: 'Ketone', img: IMG.propanone, ring: IMG.propanone.groupRing, term: 'Ketone: propanone', text: 'A carbon double-bonded to oxygen inside the chain.' },
          { label: 'Acid –COOH', img: IMG.acid, ring: ringAt(650, 370, 240, 320), term: 'Carboxylic acid: ethanoic acid', text: 'The –COOH group makes the compound an acid.' },
        ],
      },
      {
        type: 'choice', title: 'Name the group', kicker: 'Try', prompt: 'Look at the red atoms in ethanoic acid.',
        img: IMG.acid, question: 'Which functional group is in ethanoic acid?',
        choices: [{ value: 'cooh', label: '–COOH (carboxylic acid)' }, { value: 'oh', label: '–OH (alcohol)' }, { value: 'cho', label: '–CHO (aldehyde)' }],
        answer: 'cooh', reveal: { term: 'Carboxylic acid group', text: 'One carbon carries a double-bonded oxygen and an –OH group: –COOH.' },
      },
    ],
    check: { question: 'Put the ketone group –CO– on a chain of 3 carbons. What is its name?', choices: [{ value: 'propanone', label: 'Propanone' }, { value: 'propanal', label: 'Propanal' }, { value: 'propanol', label: 'Propanol' }], answer: 'propanone', explanation: 'Propane − e + one = propanone. Propanal is the aldehyde (–CHO) and propanol is the alcohol (–OH).' },
  },

  'homologous-series': {
    section: '4.2.4 Homologous Series', title: 'Homologous series',
    steps: [
      {
        type: 'zoom', title: 'The alkane family', kicker: 'Explore', prompt: 'Step through the alkanes.',
        options: [1, 2, 3, 4].map((n) => {
          const m = C.seriesMember('alkane', n);
          const img = [IMG.methane, IMG.ethane, IMG.propane, IMG.butane][n - 1];
          const name = m.name[0].toUpperCase() + m.name.slice(1);
          return { label: name, img, term: `${name}, ${pretty(m.formula)}`, text: n === 1 ? `Molecular mass ${m.mass} u.` : `Molecular mass ${m.mass} u: ${m.mass - C.seriesMember('alkane', n - 1).mass} u more than the one before.` };
        }),
      },
      {
        type: 'count', title: 'What is added each time?', kicker: 'Count', prompt: 'Butane is propane with one more unit. Count the units along the chain.',
        img: IMG.butane, button: 'Count next CH₂ unit',
        marks: [[225, 335], [405, 225], [590, 345], [770, 225]].map(([x, y], i) => ({ x, y, ring: ringAt(x, y, 110, 120), term: i === 0 || i === 3 ? 'CH₃ at the end' : 'CH₂ in the middle', text: i === 0 || i === 3 ? 'An end carbon carries three hydrogens.' : 'A middle carbon carries two hydrogens: a –CH₂– unit.' })),
        intro: { term: 'Butane, C₄H₁₀', text: 'CH₃–CH₂–CH₂–CH₃.' },
        done: { term: 'Each step adds –CH₂–', text: 'Successive members differ by –CH₂–, which is 12 u + 2 × 1 u = 14 u.' },
      },
      {
        type: 'choice', title: 'Predict the next member', kicker: 'Predict', prompt: 'Alkanes follow CₙH₂ₙ₊₂.',
        img: IMG.butane, question: 'What is the formula of the alkane with 5 carbon atoms?',
        choices: [{ value: 'C5H12', label: 'C₅H₁₂' }, { value: 'C5H10', label: 'C₅H₁₀' }, { value: 'C5H8', label: 'C₅H₈' }],
        answer: 'C5H12', reveal: { term: `Pentane, ${pretty(C.seriesMember('alkane', 5).formula)}`, text: '2 × 5 + 2 = 12 hydrogens. Members of a series have similar chemical properties, but melting and boiling points rise as the chain gets longer.' },
      },
    ],
    check: { question: 'Step from one alkane to the next. By how much does the molecular mass change?', choices: [{ value: '14', label: '14 u' }, { value: '12', label: '12 u' }, { value: '16', label: '16 u' }], answer: '14', explanation: 'Each step adds –CH₂–: 12 u + 2 × 1 u = 14 u.' },
  },

  'nomenclature-carbon-compounds': {
    section: '4.2.5 Nomenclature of Carbon Compounds', title: 'Naming carbon compounds',
    steps: [
      {
        type: 'count', title: 'Step 1: count the carbons', kicker: 'Count', prompt: 'Count the carbon atoms in this alcohol.',
        img: IMG.ethanol, button: 'Count next carbon',
        marks: [{ x: 280, y: 345, tag: 'C1' }, { x: 570, y: 370, tag: 'C2' }].map((m) => ({ ...m, ring: ringAt(m.x, m.y, 90), term: 'Carbon', text: 'One carbon in the chain.' })),
        intro: { term: 'Count the chain', text: 'The number of carbons gives the stem: 1 meth, 2 eth, 3 prop, 4 but.' },
        done: { term: '2 carbons: "eth"', text: 'The parent alkane is ethane.' },
      },
      {
        type: 'order', title: 'Step 2: add the suffix', kicker: 'Try', prompt: 'Tap the parent chain first, then the functional group.',
        img: IMG.ethanol, arrows: true,
        parts: [
          { id: 'chain', label: 'Carbon chain', x: 160, y: 250, w: 520, h: 210, at: { x: 425, y: 360 }, tag: 'ethane', text: 'The two-carbon chain gives ethane.', early: 'Start with the parent chain.' },
          { id: 'group', label: '–OH group', x: 560, y: 50, w: 400, h: 200, at: { x: 765, y: 160 }, tag: '–ol', text: 'An alcohol takes the suffix "-ol".', early: 'Name the parent chain first.' },
        ],
        intro: { term: 'Ethane + –OH', text: 'Drop the final "e" of the alkane and add the suffix of the group.' },
        done: { term: 'Ethanol', text: 'Ethane − e + ol = ethanol. Other suffixes: -al (aldehyde), -one (ketone), -oic acid (carboxylic acid).' },
      },
      {
        type: 'zoom', title: 'Prefix or suffix?', kicker: 'Explore', prompt: 'Tap a name to see where its group is.',
        options: [
          { label: 'Chloromethane', img: IMG.chloromethane, ring: ringAt(825, 175, 140), term: 'Chloro- is a prefix', text: 'Halogens go before the name: chlorine on methane gives chloromethane.' },
          { label: 'Propanone', img: IMG.propanone, ring: IMG.propanone.groupRing, term: 'Propane − e + one', text: 'Three carbons with a ketone group give propanone.' },
          { label: 'Ethanoic acid', img: IMG.acid, ring: ringAt(650, 370, 240, 320), term: 'Ethane − e + oic acid', text: 'Two carbons with a –COOH group give ethanoic acid.' },
        ],
      },
    ],
    check: { question: 'What is the name of CH₃–CH₂–CH₂–OH?', choices: [{ value: 'propanol', label: 'Propanol' }, { value: 'propanal', label: 'Propanal' }, { value: 'propanone', label: 'Propanone' }], answer: 'propanol', explanation: 'Three carbons give "prop", and the –OH group gives the suffix "-ol": propane − e + ol = propanol.' },
  },

  'chemical-properties-carbon-compounds': {
    section: '4.3 Chemical Properties of Carbon Compounds', title: 'Chemical properties of carbon compounds',
    steps: [
      {
        type: 'zoom', title: 'Four kinds of reaction', kicker: 'Explore', prompt: 'Tap a reaction to see an example.',
        options: [
          { label: 'Combustion', img: IMG.flames, term: 'Combustion', text: 'Carbon compounds burn in oxygen to give carbon dioxide, water, heat and light.' },
          { label: 'Oxidation', img: IMG.acid, ring: ringAt(650, 370, 240, 320), term: 'Oxidation', text: 'An oxidising agent adds oxygen: ethanol becomes ethanoic acid.' },
          { label: 'Addition', img: IMG.ethene, ring: ringAt(500, 410, 115, 75), term: 'Addition', text: 'Hydrogen adds across the double bond of an unsaturated compound.' },
          { label: 'Substitution', img: IMG.chloromethane, ring: ringAt(825, 175, 140), term: 'Substitution', text: 'In sunlight, chlorine takes the place of a hydrogen atom.' },
        ],
      },
      {
        type: 'choice', title: 'Burning methane', kicker: 'Predict', prompt: 'Methane is the main gas in natural gas.',
        img: IMG.methane, question: 'What forms when methane burns completely in oxygen?',
        choices: [{ value: 'co2', label: 'Carbon dioxide and water' }, { value: 'c', label: 'Only carbon (soot)' }, { value: 'h2', label: 'Hydrogen and carbon' }],
        answer: 'co2', reveal: { term: 'CH₄ + 2O₂ → CO₂ + 2H₂O', text: 'Heat and light are given out too. That is why methane is used as a fuel.' },
      },
      {
        type: 'choice', title: 'From oil to ghee', kicker: 'Think', prompt: 'Vegetable oils are unsaturated.',
        img: IMG.oil, img2: IMG.ghee, question: 'Which reaction turns vegetable oil into solid vanaspati ghee?',
        choices: [{ value: 'add', label: 'Addition of hydrogen' }, { value: 'sub', label: 'Substitution by chlorine' }, { value: 'burn', label: 'Combustion' }],
        answer: 'add', reveal: { term: 'Hydrogenation', text: 'Hydrogen adds to the double bonds in the presence of a nickel catalyst. The saturated fat is solid.' },
      },
    ],
    check: { question: 'Which reaction needs sunlight?', choices: [{ value: 'sub', label: 'Substitution of methane by chlorine' }, { value: 'add', label: 'Addition of hydrogen to oil' }, { value: 'ox', label: 'Oxidation of ethanol by KMnO₄' }], answer: 'sub', explanation: 'Chlorine replaces hydrogen atoms of methane only in the presence of sunlight. Addition needs a nickel catalyst.' },
  },

  'combustion-carbon-compounds': {
    section: '4.3.1 Combustion', title: 'Combustion',
    steps: [
      {
        type: 'zoom', title: 'Adjust the air hole', kicker: 'Observe', prompt: 'Activity 4.4: tap the air-hole setting of the Bunsen burner.',
        options: IMG.flames.zones.map((z) => ({ ...z, img: IMG.flames })),
      },
      {
        type: 'count', title: 'Balance the burning of methane', kicker: 'Count', prompt: 'Count the hydrogen atoms. Every two hydrogens make one water molecule.',
        img: IMG.methane, button: 'Count next hydrogen',
        marks: [[530, 195], [810, 505], [190, 600], [635, 815]].map(([x, y], i) => ({ x, y, term: `Hydrogen ${i + 1}`, text: i % 2 ? `That makes ${(i + 1) / 2} water molecule${i > 1 ? 's' : ''}, H₂O.` : 'One hydrogen atom.' })),
        intro: { term: 'CH₄ + O₂ → CO₂ + H₂O', text: 'This equation is not balanced yet.' },
        done: { term: 'CH₄ + 2O₂ → CO₂ + 2H₂O', text: '4 hydrogens give 2 H₂O. The carbon gives 1 CO₂. That needs 4 oxygen atoms, which is 2 O₂.' },
      },
      {
        type: 'choice', title: 'Blackened vessels', kicker: 'Think', prompt: 'The bottom of a cooking vessel is turning black.',
        img: IMG.flames, question: 'What does this tell you about the stove?',
        choices: [{ value: 'air', label: 'The air holes are blocked; fuel burns incompletely' }, { value: 'hot', label: 'The flame is too hot' }, { value: 'fine', label: 'Nothing; this is normal' }],
        answer: 'air', reveal: { term: 'Incomplete combustion', text: 'With too little air, even saturated fuels give a yellow, sooty flame. The soot is unburnt carbon, and fuel is wasted.' },
      },
    ],
    check: { question: 'Burn methane and close the air hole. What happens?', choices: [{ value: 'sooty', label: 'Yellow, sooty flame' }, { value: 'blue', label: 'Flame stays clean and blue' }, { value: 'out', label: 'No change at all' }], answer: 'sooty', explanation: 'With limited air, even a saturated hydrocarbon burns incompletely and gives a sooty flame, like blackened cooking vessels when the stove\'s air holes are blocked.' },
  },

  'oxidation-carbon-compounds': {
    section: '4.3.2 Oxidation', title: 'Oxidation',
    steps: [
      {
        type: 'custom', title: 'Add potassium permanganate', kicker: 'Try', prompt: 'Activity 4.5: add alkaline KMnO₄ to warm ethanol, one drop at a time.',
        render: PermanganateStep,
      },
      {
        type: 'zoom', title: 'What changed?', kicker: 'Explore', prompt: 'Compare the molecule before and after.',
        options: [
          { label: 'Ethanol', img: IMG.ethanol, ring: ringAt(640, 300, 260, 230), term: 'Before: ethanol, CH₃CH₂OH', text: 'The end carbon carries two hydrogens and an –OH group.' },
          { label: 'Ethanoic acid', img: IMG.acid, ring: ringAt(650, 370, 240, 320), term: 'After: ethanoic acid, CH₃COOH', text: 'The end carbon now has a double-bonded oxygen: oxygen has been added.' },
        ],
      },
      {
        type: 'choice', title: 'Name the role', kicker: 'Think', prompt: 'KMnO₄ added oxygen to ethanol.',
        img: IMG.acid, question: 'What is alkaline potassium permanganate called in this reaction?',
        choices: [{ value: 'ox', label: 'An oxidising agent' }, { value: 'cat', label: 'A catalyst' }, { value: 'fuel', label: 'A fuel' }],
        answer: 'ox', reveal: { term: 'Oxidising agent', text: 'Substances that add oxygen to others are oxidising agents. Acidified potassium dichromate does the same job.' },
      },
    ],
    check: { question: 'Keep adding drops. Why does the colour finally stay?', choices: [{ value: 'used', label: 'All the ethanol has been oxidised' }, { value: 'catalyst', label: 'KMnO₄ is only a catalyst' }, { value: 'cold', label: 'The ethanol has cooled down' }], answer: 'used', explanation: 'Each drop is used up while ethanol remains. When all ethanol has become ethanoic acid, excess oxidising agent stays coloured.' },
  },

  'addition-reaction-carbon': {
    section: '4.3.3 Addition Reaction', title: 'Addition reaction',
    steps: [
      {
        type: 'drag', title: 'Add hydrogen to ethene', kicker: 'Try', prompt: 'Drag a hydrogen molecule onto the double bond, then onto a hydrogen atom to compare.',
        img: IMG.ethene,
        items: [{ id: 'h2', label: 'H₂ with nickel', short: 'H₂ + Ni', icon: (x, y, s) => <g>{dot(x + s * 0.34, y + s * 0.45, '#eef1f4', s * 0.17)}{dot(x + s * 0.66, y + s * 0.45, '#eef1f4', s * 0.17)}<circle cx={x + s * 0.34} cy={y + s * 0.45} r={s * 0.17} fill="none" stroke="#8b95a3" strokeWidth="3" /><circle cx={x + s * 0.66} cy={y + s * 0.45} r={s * 0.17} fill="none" stroke="#8b95a3" strokeWidth="3" /></g>, x: 440, y: 640 }],
        targets: [
          { id: 'cc', x: 410, y: 340, w: 180, h: 140, label: 'C=C' },
          { id: 'ch', x: 60, y: 60, w: 200, h: 200, label: 'C–H' },
        ],
        judge: (_, t) => (t === 'cc'
          ? { ok: true, mark: 'C₂H₆', term: 'C₂H₄ + H₂ → C₂H₆', text: 'With a nickel catalyst, each carbon of the double bond takes one hydrogen. Ethene becomes ethane, a saturated compound.' }
          : { ok: false, mark: 'no change', term: 'No addition here', text: 'A single C–H bond has no room for more atoms. Addition happens only at a double or triple bond.' }),
        intro: { term: 'Ethene, C₂H₄', text: 'An unsaturated compound with one double bond.' },
      },
      {
        type: 'fade', title: 'Hydrogenation of oil', kicker: 'Observe', prompt: 'Move the slider to add hydrogen to vegetable oil, with a nickel catalyst.',
        img: IMG.oil, img2: IMG.ghee, label: 'Hydrogen added', left: 'Oil: unsaturated', right: 'Ghee: saturated',
        stages: [
          { at: 0, term: 'Vegetable oil', text: 'A liquid with long unsaturated carbon chains.' },
          { at: 50, term: 'Hydrogen adds to double bonds', text: 'The nickel catalyst helps hydrogen add across the double bonds.' },
          { at: 90, term: 'Vanaspati ghee', text: 'The chains are now saturated, and the fat is solid at room temperature.' },
        ],
      },
      {
        type: 'choice', title: 'Which fat is healthier?', kicker: 'Think', prompt: 'Oils and animal fats differ in their carbon chains.',
        img: IMG.oil, question: 'Which is advised for cooking?',
        choices: [{ value: 'oil', label: 'Vegetable oils with unsaturated chains' }, { value: 'fat', label: 'Animal fats with saturated chains' }],
        answer: 'oil', reveal: { term: 'Unsaturated oils are healthier', text: 'Animal fats generally contain saturated fatty acids, which are said to be harmful for health. Oils with unsaturated fatty acids should be chosen.' },
      },
    ],
    check: { question: 'Turn the nickel off and add hydrogen. What is the role of nickel?', choices: [{ value: 'catalyst', label: 'It is a catalyst' }, { value: 'reactant', label: 'It is used up as a reactant' }, { value: 'product', label: 'It is a product' }], answer: 'catalyst', explanation: 'A catalyst makes the reaction happen without being changed itself. Unsaturated hydrocarbons add hydrogen in the presence of nickel or palladium.' },
  },

  'substitution-reaction-carbon': {
    section: '4.3.4 Substitution Reaction', title: 'Substitution reaction',
    steps: [
      {
        type: 'drag', title: 'Chlorine and methane', kicker: 'Try', prompt: 'Drag chlorine onto a hydrogen atom of methane, in sunlight or in the dark.',
        img: IMG.methane,
        items: [
          { id: 'sun', label: 'Cl₂ in sunlight', short: 'sunlight', icon: (x, y, s) => <g>{dot(x + s * 0.5, y + s * 0.42, '#34b84a', s * 0.26)}<circle cx={x + s * 0.5} cy={y + s * 0.42} r={s * 0.36} fill="none" stroke="#f0b429" strokeWidth={s * 0.06} strokeDasharray={`${s * 0.06} ${s * 0.05}`} /></g>, x: 40, y: 40 },
          { id: 'dark', label: 'Cl₂ in the dark', short: 'dark', icon: (x, y, s) => <g><rect x={x} y={y} width={s} height={s * 0.85} rx="8" fill="#2b3440" />{dot(x + s * 0.5, y + s * 0.42, '#34b84a', s * 0.26)}</g>, x: 40, y: 230 },
        ],
        targets: [[530, 195], [810, 505], [190, 600], [635, 815]].map(([x, y], i) => ({ id: `h${i}`, x: x - 105, y: y - 105, w: 210, h: 210 })),
        judge: (item) => (item === 'sun'
          ? { ok: true, tint: '#34b84a', term: 'A hydrogen is replaced', text: 'CH₄ + Cl₂ → CH₃Cl + HCl. One chlorine atom takes the place of a hydrogen atom; the other forms HCl.' }
          : { ok: false, term: 'No reaction in the dark', text: 'Methane and chlorine do not react without sunlight.' }),
        draw: (t, r) => r?.ok && <g pointerEvents="none"><circle cx={t.x + t.w / 2} cy={t.y + t.h / 2} r={t.w * 0.5} fill="#34b84a" opacity="0.85" /><Tag x={t.x + t.w / 2} y={t.y + t.h / 2 + 14} text="Cl" w={1000} color="#fff" halo="none" /></g>,
        countLabel: (n) => `${n} of 4 hydrogens tried`,
        intro: { term: 'Methane, CH₄', text: 'Saturated hydrocarbons are fairly unreactive.' },
        done: { term: 'Substitution', text: 'One type of atom takes the place of another. Many products form step by step: CH₃Cl, CH₂Cl₂, CHCl₃ and CCl₄.' },
      },
      {
        type: 'zoom', title: 'The first product', kicker: 'Explore', prompt: 'Tap to zoom into chloromethane.',
        options: [
          { label: 'Whole molecule', img: IMG.chloromethane, term: 'Chloromethane, CH₃Cl', text: 'Methane with one hydrogen replaced by chlorine.' },
          { label: 'Chlorine', img: IMG.chloromethane, zoom: { x: 560, y: 0, w: 440, h: 400 }, ring: ringAt(825, 175, 140), term: 'Chlorine atom', text: 'It sits where a hydrogen atom used to be.' },
          { label: 'Hydrogens left', img: IMG.chloromethane, zoom: { x: 40, y: 60, w: 560, h: 720 }, ring: ringAt(270, 430, 260, 330), term: 'Three hydrogens left', text: 'More chlorine in sunlight can replace these too.' },
        ],
      },
      {
        type: 'choice', title: 'Addition or substitution?', kicker: 'Think', prompt: 'Compare the two reactions.',
        img: IMG.chloromethane, question: 'Why can methane not take part in an addition reaction?',
        choices: [{ value: 'sat', label: 'It is saturated: it has no double bond' }, { value: 'small', label: 'It is too small' }, { value: 'gas', label: 'It is a gas' }],
        answer: 'sat', reveal: { term: 'Saturated compounds substitute', text: 'With only single bonds, methane cannot add atoms. Atoms can only be swapped, so it reacts by substitution.' },
      },
    ],
    check: { question: 'In sunlight, what does each Cl₂ molecule do to methane?', choices: [{ value: 'replace', label: 'Replaces one H atom and forms HCl' }, { value: 'add', label: 'Adds across a double bond' }, { value: 'burn', label: 'Burns it to CO₂' }], answer: 'replace', explanation: 'Chlorine replaces hydrogen atoms one by one: CH₄ + Cl₂ → CH₃Cl + HCl. One type of atom takes the place of another.' },
  },

  'important-carbon-compounds-ethanol': {
    section: '4.4 Some Important Carbon Compounds', title: 'Ethanol and ethanoic acid',
    steps: [
      {
        type: 'zoom', title: 'Two compounds, two carbons each', kicker: 'Explore', prompt: 'Tap a compound.',
        options: [
          { label: 'Ethanol', img: IMG.ethanol, ring: ringAt(765, 160, 210, 120), term: 'Ethanol, C₂H₅OH', text: 'Commonly called alcohol. It is the active ingredient of alcoholic drinks and is used in tincture of iodine and cough syrups.' },
          { label: 'Ethanoic acid', img: IMG.acid, ring: ringAt(650, 370, 240, 320), term: 'Ethanoic acid, CH₃COOH', text: 'Commonly called acetic acid. Vinegar is 5–8% acetic acid in water.' },
          { label: 'Vinegar', img: IMG.vinegar, term: 'Vinegar', text: 'Used widely as a preservative in pickles.' },
        ],
      },
      {
        type: 'choice', title: 'A good solvent', kicker: 'Think', prompt: 'Ethanol is a liquid at room temperature.',
        img: IMG.ethanol, question: 'Why is ethanol used in medicines like tincture of iodine?',
        choices: [{ value: 'solvent', label: 'It is a good solvent' }, { value: 'acid', label: 'It is a strong acid' }, { value: 'metal', label: 'It conducts electricity' }],
        answer: 'solvent', reveal: { term: 'A good solvent', text: 'Many substances dissolve in ethanol. Taking even small amounts of pure ethanol (absolute alcohol) can be lethal, and drinking alcohol over time harms health.' },
      },
      {
        type: 'choice', title: 'Denatured alcohol', kicker: 'Think', prompt: 'Industrial alcohol is sometimes mixed with methanol and a blue dye.',
        img: IMG.ethanol, question: 'Why is methanol added to industrial ethanol?',
        choices: [{ value: 'poison', label: 'To make it unfit for drinking' }, { value: 'burn', label: 'To make it burn better' }, { value: 'smell', label: 'To give it a nice smell' }],
        answer: 'poison', reveal: { term: 'Denatured alcohol', text: 'Methanol is oxidised to methanal in the liver. Methanal reacts with the cells and can cause blindness or death, so denatured alcohol cannot be drunk.' },
      },
    ],
    check: { question: 'What is vinegar?', choices: [{ value: 'acid', label: 'A 5–8% solution of acetic acid in water' }, { value: 'alcohol', label: 'Pure ethanol' }, { value: 'ester', label: 'An ester with a fruity smell' }], answer: 'acid', explanation: 'Vinegar is a dilute solution of ethanoic (acetic) acid in water and is used as a preservative in pickles.' },
  },

  'properties-ethanol': {
    section: '4.4.1 Properties of Ethanol', title: 'Properties of ethanol',
    steps: [
      {
        type: 'choice', title: 'Sodium and ethanol', kicker: 'Predict', prompt: 'Activity 4.6 (teacher demonstration): a small piece of sodium is dropped into ethanol.',
        img: IMG.ethanol, question: 'Which gas is given off?',
        choices: [{ value: 'h2', label: 'Hydrogen' }, { value: 'co2', label: 'Carbon dioxide' }, { value: 'o2', label: 'Oxygen' }],
        answer: 'h2', reveal: { term: '2Na + 2CH₃CH₂OH → 2CH₃CH₂O⁻Na⁺ + H₂', text: `Hydrogen burns with a pop. The other product is sodium ethoxide.` },
        overlay: (img) => <g pointerEvents="none">{[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={830 + (k % 3) * 45} cy={430 - k * 55} r={14 + (k % 2) * 6} fill="none" stroke="#287fd1" strokeWidth="4" />)}<Tag x={860} y={520} text="H₂" w={img.w} color="#287fd1" /></g>,
      },
      {
        type: 'fade', title: 'Heat with concentrated sulphuric acid', kicker: 'Try', prompt: 'Heat ethanol with excess concentrated H₂SO₄. Move the temperature slider.',
        img: IMG.ethanol, img2: IMG.ethene, label: 'Temperature', format: (t) => `${Math.round(300 + t * 150)} K`, left: '300 K', right: '450 K',
        fade: (t) => (300 + t * 150 >= C.DEHYDRATION_TEMPERATURE ? 1 : 0),
        stages: [
          { at: 0, term: 'Ethanol', text: 'Nothing happens yet. The acid needs a high temperature.' },
          { at: Math.ceil(((C.DEHYDRATION_TEMPERATURE - 300) / 150) * 100), term: 'Ethene at 443 K', text: 'CH₃CH₂OH → CH₂=CH₂ + H₂O. Concentrated sulphuric acid removes water from ethanol: it is a dehydrating agent.' },
        ],
      },
      {
        type: 'choice', title: 'Which property?', kicker: 'Think', prompt: 'Ethanol loses water to become ethene.',
        img: IMG.ethene, question: 'What kind of compound is the product, ethene?',
        choices: [{ value: 'unsat', label: 'An unsaturated hydrocarbon' }, { value: 'alcohol', label: 'An alcohol' }, { value: 'acid', label: 'An acid' }],
        answer: 'unsat', reveal: { term: 'Ethene is unsaturated', text: 'Removing H and OH from neighbouring carbons leaves a carbon–carbon double bond.' },
      },
    ],
    check: { question: 'Drop sodium into ethanol and test the gas. Which gas burns with a pop?', choices: [{ value: 'h2', label: 'Hydrogen' }, { value: 'co2', label: 'Carbon dioxide' }, { value: 'o2', label: 'Oxygen' }], answer: 'h2', explanation: '2Na + 2CH₃CH₂OH → 2CH₃CH₂O⁻Na⁺ + H₂. Hydrogen burns with a pop sound.' },
  },

  'properties-ethanoic-acid': {
    section: '4.4.2 Properties of Ethanoic Acid', title: 'Properties of ethanoic acid',
    steps: [
      {
        type: 'choice', title: 'A weak acid', kicker: 'Predict', prompt: 'Activity 4.7: compare dilute ethanoic acid and dilute hydrochloric acid of the same strength with universal indicator.',
        img: IMG.vinegar, question: 'Which shows the higher pH?',
        choices: [{ value: 'acetic', label: 'Ethanoic acid' }, { value: 'hcl', label: 'Hydrochloric acid' }],
        answer: 'acetic', reveal: { term: `Ethanoic acid: pH about ${C.acidPH('acetic', 0.1).toFixed(1)}; HCl: pH ${C.acidPH('HCl', 0.1).toFixed(0)}`, text: 'Carboxylic acids are weak acids: they are only partly ionised. Pure ethanoic acid freezes at 290 K in cold climates, so it is called glacial acetic acid.' },
      },
      {
        type: 'fade', title: 'Esterification', kicker: 'Try', prompt: 'Activity 4.8: warm ethanoic acid and ethanol with a few drops of concentrated sulphuric acid. Move the time slider.',
        img: IMG.acid, img2: IMG.ester, label: 'Warming time', left: '0 min', right: '10 min',
        format: (t) => `${Math.round(t * 10)} min, ${Math.round(C.esterFraction(t * 10) * 100)}% ester`,
        fade: (t) => C.esterFraction(t * 10) / 0.67,
        overlay: (t, img) => C.esterFraction(t * 10) >= C.ESTER_SMELL_THRESHOLD && img === IMG.ester && <Tag x={500} y={505} text="sweet, fruity smell" w={1000} color="#2f8a5b" />,
        stages: [
          { at: 0, term: 'Ethanoic acid + ethanol', text: 'The acid catalyst is added and the mixture is warmed in a water bath.' },
          { at: 10, term: 'Ester forming', text: 'CH₃COOH + CH₃CH₂OH → CH₃COOCH₂CH₃ + H₂O, with an acid catalyst.' },
          { at: ESTER_SMELL_AT, term: 'Ethyl ethanoate: a sweet smell', text: 'Esters are sweet-smelling substances used in perfumes and flavouring agents.' },
        ],
      },
      {
        type: 'choice', title: 'With a hydrogencarbonate', kicker: 'Predict', prompt: 'Activity 4.9: add ethanoic acid to sodium hydrogencarbonate.',
        img: IMG.vinegar, question: 'The gas turns lime water milky. Which gas is it?',
        choices: [{ value: 'co2', label: 'Carbon dioxide' }, { value: 'h2', label: 'Hydrogen' }, { value: 'o2', label: 'Oxygen' }],
        answer: 'co2', reveal: { term: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂', text: 'Ethanoic acid gives a salt (sodium acetate), water and carbon dioxide. With sodium hydroxide it gives sodium acetate and water.' },
      },
    ],
    check: { question: 'An ester is heated with sodium hydroxide. What is this reaction called?', choices: [{ value: 'sap', label: 'Saponification' }, { value: 'est', label: 'Esterification' }, { value: 'sub', label: 'Substitution' }], answer: 'sap', explanation: 'CH₃COOC₂H₅ + NaOH → C₂H₅OH + CH₃COONa. The ester turns back into an alcohol and the sodium salt of the acid. This is used to make soap.' },
  },

  'soaps-detergents': {
    section: '4.5 Soaps and Detergents', title: 'Soaps and detergents',
    steps: [
      {
        type: 'tap', title: 'Parts of a soap molecule', kicker: 'Explore', prompt: 'Tap the two ends of the soap molecules in the micelle.',
        img: IMG.micelle, parts: IMG.micelle.parts,
        intro: { term: 'Soap', text: 'A soap is the sodium or potassium salt of a long-chain carboxylic acid.' },
        done: { term: 'Two different ends', text: 'The ionic end dissolves in water; the long carbon chain dissolves in oil.' },
      },
      {
        type: 'drag', title: 'Trap the oily dirt', kicker: 'Try', prompt: 'Drag the oil drop into the centre of the micelle. You can also tap the centre.',
        img: IMG.micelle,
        items: [{ id: 'oil', label: 'Oil drop', short: 'oil', icon: (x, y, s) => <ellipse cx={x + s / 2} cy={y + s * 0.42} rx={s * 0.36} ry={s * 0.3} fill="#e0b03a" stroke="#a87b12" strokeWidth="3" />, ...IMG.micelle.oilStart }],
        targets: IMG.micelle.targets,
        judge: (_, t) => (t === 'core'
          ? { ok: true, mark: 'oil held', term: 'Micelle', text: 'The tails dissolve in the oil and the ionic ends face the water. The oily dirt is held in the centre and rinsed away by water.' }
          : { ok: false, term: 'Oil does not mix with water', text: 'Outside the cluster the oil just floats on the water. Put it where the tails point.' }),
        draw: (t, r) => r?.ok && <ellipse cx={t.x + t.w / 2} cy={t.y + t.h / 2} rx={t.w * 0.33} ry={t.h * 0.3} fill="#e0b03a" opacity="0.75" pointerEvents="none" />,
        intro: { term: 'Soap in water', text: 'Soap molecules gather in clusters with their tails inside.' },
      },
      {
        type: 'choice', title: 'Soap in hard water', kicker: 'Predict', prompt: 'Activity 4.11: shake soap solution with hard water, which contains calcium and magnesium salts.',
        img: IMG.tubes, question: 'What do you see?',
        choices: [{ value: 'scum', label: 'Little foam and a curdy white scum' }, { value: 'foam', label: 'Lots of foam' }],
        answer: 'scum', reveal: { term: 'Scum', text: 'Soap reacts with calcium and magnesium salts to form an insoluble scum, wasting soap. Detergents do not form scum, so they work in hard water too.' },
      },
    ],
    check: { question: 'In a soap micelle in water, where do the hydrocarbon tails point?', choices: [{ value: 'oil', label: 'Into the oil drop' }, { value: 'water', label: 'Out into the water' }, { value: 'random', label: 'In random directions' }], answer: 'oil', explanation: 'The tails are hydrophobic and dissolve in oil; the ionic ends are hydrophilic and face the water.' },
  },
};


/* Activity 4.5: drops of alkaline KMnO4 into warm ethanol. */
function PermanganateStep() {
  const [drops, setDrops] = useState(0);
  const s = C.oxidationAfterDrops(drops);
  const img = IMG.permanganate; const L = img.liquid;
  return <>
    <Picture src={img.src} w={img.w} h={img.h} alt={img.alt} maxHeight={420}>
      <Tag x={L.tagX} y={L.tagY} text={drops === 0 ? 'KMnO₄ crystals' : s.colourPersists ? 'purple stays' : 'colour disappears'} w={img.w} color={s.colourPersists ? '#7b2d84' : '#1f2933'} />
      {Array.from({ length: drops }, (_, k) => <circle key={k} cx={img.w / 2 + (k - (drops - 1) / 2) * 70} cy={img.h - 70} r={26} fill={k < 6 ? '#f6e3f4' : '#7b2d84'} stroke="#7b2d84" strokeWidth="4" />)}
    </Picture>
    <Row><Button disabled={drops >= 9} onClick={() => setDrops(drops + 1)}>Add a drop of KMnO₄</Button><span className="lk-count">{drops} drops · ethanol left {s.ethanolLeft} of 6</span>{drops > 0 && <Button ghost onClick={() => setDrops(0)}>Reset</Button>}</Row>
    {drops === 0 ? <Caption term="Warm ethanol">These are potassium permanganate crystals. Their alkaline solution is purple. Each circle will show one drop added.</Caption>
      : s.colourPersists ? <Caption term="The colour stays">All the ethanol has been oxidised to ethanoic acid, so the extra permanganate is not used up.</Caption>
        : <Caption term="The purple colour disappears">The permanganate is used up as it oxidises ethanol: CH₃CH₂OH → CH₃COOH.</Caption>}
  </>;
}

function pretty(f) { return f.replace(/(\d+)/g, (d) => d.split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[c]).join('')); }

export default function CarbonLab({ topicId, onSimulationActivity }) {
  const topic = TOPICS[topicId] || TOPICS['carbon-covalent-bond'];
  return <section className="mt-lab cb-lab" aria-label="Carbon and its compounds">
    <TopicLesson topic={topic} credits={credits} topicId={topicId || 'carbon-covalent-bond'} onActivity={onSimulationActivity} />
  </section>;
}

export { TOPICS };
