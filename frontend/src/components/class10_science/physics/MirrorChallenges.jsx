import React, { useState } from 'react';
import { Prompt, Segments, Caption, Slider, Button, Row, Split, Picture } from '../lesson/LessonKit.jsx';
import OpticalBench, { solveBench, imagePlace, natureText, fmt, lc1, isMirror, mirrorRegion, lensRegion, RAY_COLORS } from './MirrorCanvas.jsx';
import './lt-light.css';
// PHOTOS_START: real photographs (Wikimedia Commons, free licences; see assets/light/credits.json)
import concaveMirrorImg from '../assets/light/concave-mirror.webp';
import shavingImg from '../assets/light/shaving-mirror.webp';
import roadImg from '../assets/light/road-mirror.webp';
import wingImg from '../assets/light/wing-mirror.webp';
import pencilImg from '../assets/light/pencil.webp';
import slabImg from '../assets/light/slab-beam.webp';
import lensBurnImg from '../assets/light/lens-burn.webp';
import trialPm1Img from '../assets/light/trial-pm1.webp';
import trialFrameImg from '../assets/light/trial-frame.webp';
import convexLensImg from '../assets/light/convex-lens.webp';
import magnifierImg from '../assets/light/magnifier.webp';
import solarImg from '../assets/light/solar-cooker.webp';
import solarLehImg from '../assets/light/solar-leh.webp';
import projectorImg from '../assets/light/projector.webp';
import spoonInnerImg from '../assets/light/spoon-inner.webp';
import diamondImg from '../assets/light/diamond.webp';
import coinsWaterImg from '../assets/light/coins-water.webp';
import concaveLensImg from '../assets/light/concave-lens-rays.webp';
import kittenImg from '../assets/light/mirror-kitten.webp';
import keroseneImg from '../assets/light/kerosene.webp';
import credits from '../assets/light/credits.json';
export const LIGHT_CREDITS = credits;
export const PHOTOS = {
  concaveMirror: { src: concaveMirrorImg, w: 960, h: 658, alt: 'A small concave mirror standing beside a coin', note: 'A concave mirror: its reflecting surface curves inwards.' },
  shaving: { src: shavingImg, w: 520, h: 974, alt: 'A magnifying make-up mirror on a stand', note: 'A shaving or make-up mirror is concave. Your face is between P and F.' },
  road: { src: roadImg, w: 960, h: 720, alt: 'A round convex safety mirror on a metro platform in Howrah', note: 'A convex safety mirror on a metro platform shows a wide view.' },
  wing: { src: wingImg, w: 960, h: 540, alt: 'A car wing mirror showing the road behind', note: 'A car’s rear-view (wing) mirror is convex.' },
  pencil: { src: pencilImg, w: 960, h: 544, alt: 'A pencil in a glass of water looks bent at the water surface',
    zones: {
      all: { label: 'Whole glass', zoom: null, ring: null, term: 'A pencil in water', text: 'The pencil looks bent where it enters the water.' },
      above: { label: 'Above water', zoom: { x: 440, y: 10, w: 230, h: 250 }, ring: { cx: 555, cy: 140, rx: 70, ry: 120 }, term: 'Above the water', text: 'Light from this part comes straight through the air to your eye.' },
      surface: { label: 'At the surface', zoom: { x: 380, y: 175, w: 210, h: 160 }, ring: { cx: 478, cy: 255, rx: 60, ry: 42 }, term: 'At the water surface', text: 'The pencil seems to break here, at the boundary between water and air.' },
      below: { label: 'Below water', zoom: { x: 280, y: 240, w: 260, h: 240 }, ring: { cx: 400, cy: 350, rx: 95, ry: 105 }, term: 'Under the water', text: 'Light from this part bends as it leaves the water, so the part seems to be in a different place.' },
    } },
  slab: { src: slabImg, w: 960, h: 638, alt: 'A real light beam passing through a rectangular glass block',
    geom: { O: { x: 425, y: 398 }, t: { x: 0.678, y: 0.735 }, n: { x: 0.735, y: -0.678 }, thick: 254, thickMm: 50, len: 240 } },
  lensBurn: { src: lensBurnImg, w: 960, h: 686, alt: 'A convex lens focuses sunlight and lights a matchstick', note: 'A convex lens brings sunlight to a point. The heat lights a matchstick.' },
  spectacles: { src: trialPm1Img, w: 960, h: 720, alt: 'Two trial lenses marked −1 and +1', note: 'Trial lenses are marked with their power in dioptres: −1 and +1.' },
  trialLenses: { src: trialFrameImg, w: 960, h: 640, alt: 'An optician puts trial lenses into a test frame on a child', note: 'An optician stacks trial lenses in a test frame.' },
  convexLens: { src: convexLensImg, w: 960, h: 552, alt: 'A convex lens held up shows an upside-down image of a distant house', note: 'A convex lens: far objects look upside down through it.' },
  magnifier: { src: magnifierImg, w: 960, h: 468, alt: 'A magnifying glass on a table', note: 'A magnifying glass is a convex lens.' },
  solar: { src: solarImg, w: 800, h: 750, alt: 'A parabolic solar cooker made of mirror panels, with a bright spot at its focus', note: 'A solar cooker: a large concave mirror brings sunlight to one bright spot.' },
  solarLeh: { src: solarLehImg, w: 960, h: 644, alt: 'A concave solar cooker in Ladakh showing an upside-down reflection of people', note: 'A concave solar cooker in Ladakh. The people far away look upside down in it.' },
  projector: { src: projectorImg, w: 960, h: 716, alt: 'An overhead projector casting an enlarged image on a screen', note: 'A projector lens makes a real, enlarged image on the screen.' },
  spoonConcave: { src: spoonInnerImg, w: 960, h: 640, alt: 'The shiny inner side of a spoon reflecting a striped umbrella' },
  diamond: { src: diamondImg, w: 960, h: 640, alt: 'A rough natural diamond crystal', note: 'Diamond: n = 2.42, the highest in Table 9.3.' },
  spoonConvex: { src: roadImg, w: 960, h: 720, alt: 'A round convex safety mirror on a metro platform', note: 'The back of a spoon bulges out, like this convex safety mirror. Both show a small, upright, wide view.' },
  torch: { src: concaveMirrorImg, w: 960, h: 658, alt: 'A small concave mirror standing beside a coin', note: 'Torch and headlight reflectors are concave mirrors like this one, with the bulb at the focus.' },
  concaveLens: { src: concaveLensImg, w: 960, h: 540, alt: 'Five parallel light beams spread out after passing through a concave lens', note: 'Parallel beams spread out after a concave lens.' },
  coinsWater: { src: coinsWaterImg, w: 960, h: 720, alt: 'Coins lying under water in a fountain', note: 'Coins under water look nearer the surface than they really are.' },
  mirror: { src: kittenImg, w: 960, h: 970, alt: 'A kitten beside a plane mirror and its reflection', note: 'A plane mirror: the image is upright, the same size, and faces the other way.' },
  kerosene: { src: keroseneImg, w: 600, h: 800, alt: 'A clear liquid in a glass jar', note: 'Kerosene is a clear liquid like this. n = 1.44, while water has n = 1.33.' },
};
// PHOTOS_END

// Shared lesson steps for spherical mirrors (9.2) and lenses (9.3.3–9.3.8). Each step pairs the
// white optical bench with a real photo of the device in use. The device can be
// 'concave-mirror', 'convex-mirror', 'convex-lens' or 'concave-lens'.

export function Photo({ photo, maxHeight = 260 }) {
  if (!photo) return null;
  return <div className="lt-stack">
    <Picture src={photo.src} w={photo.w} h={photo.h} alt={photo.alt} maxHeight={maxHeight} zoom={photo.zoom || null} ring={photo.ring || null}>{photo.overlay}</Picture>
    {photo.note && <p className="lt-photo-note">{photo.note}</p>}
  </div>;
}

export function Readout({ items, cols }) {
  return <div className="lt-readout" style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}>{items.filter(Boolean).map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>;
}

export function Choices({ options, picked, answer, revealed, onPick, label = 'Choose an answer' }) {
  return <div className="lt-choices" role="group" aria-label={label}>
    {options.map((o) => {
      const cls = revealed ? (o.value === answer ? 'right' : o.value === picked ? 'wrong' : '') : (o.value === picked ? 'picked' : '');
      return <button key={o.value} type="button" className={cls} aria-pressed={o.value === picked} disabled={revealed} onClick={() => onPick(o.value)}>{o.label}</button>;
    })}
  </div>;
}

const words = (device) => (isMirror(device)
  ? { centre: 'pole P', thing: 'mirror', C: 'C', F: 'F' }
  : { centre: 'optical centre O', thing: 'lens', C: '2F₁', F: 'F₁' });

export const regionOf = (device, u, f) => (isMirror(device) ? mirrorRegion(device, u, f) : lensRegion(device, u, f));

// Preset object positions from NCERT Tables 9.1, 9.2, 9.4 and 9.5 (multiples of f).
export function presets(device) {
  if (device === 'concave-mirror') return [['Beyond C', 2.8], ['At C', 2], ['Between C and F', 1.5], ['At F', 1], ['Between F and P', 0.55]];
  if (device === 'convex-lens') return [['Beyond 2F₁', 2.8], ['At 2F₁', 2], ['Between F₁ and 2F₁', 1.5], ['At F₁', 1], ['Between F₁ and O', 0.55]];
  return [['Far away', 3.2], ['Middle distance', 1.6], ['Close', 0.6]];
}

const defaultMarks = (device) => (isMirror(device) ? ['P', 'F', 'C'] : ['O', 'F', '2F']);

/* ---------- Drag the object and watch the image (Tables 9.1, 9.2, 9.4, 9.5) ---------- */
export function MoveObjectStep({ device, f = 15, start = 2.8, photo, kicker = 'Try', prompt, rays }) {
  const [u, setU] = useState(Math.round(start * f));
  const s = solveBench(device, u, f);
  const region = regionOf(device, u, f);
  const list = presets(device);
  const active = list.find(([, k]) => Math.abs(k * f - u) < 0.6)?.[0] || '';
  const r = rays || (isMirror(device) ? ['parallel', 'focus'] : ['parallel', 'centre']);
  return <>
    <Prompt kicker={kicker}>{prompt || <>Drag the object along the principal axis, or tap a position. Watch where the image forms.</>}</Prompt>
    <Segments label="Object position" value={active} onChange={(v) => setU(Math.round(list.find(([k]) => k === v)[1] * f * 2) / 2)} options={list.map(([k]) => ({ value: k, label: k }))} />
    <Split side={<><Readout items={[['Object', region], ['Image', imagePlace(device, s, f)], ['Nature', natureText(s)]]} /><Photo photo={photo} maxHeight={200} /></>}>
      <OpticalBench device={device} u={u} f={f} rays={r} marks={defaultMarks(device)} onU={setU} uMin={isMirror(device) ? 3 : 3} uMax={isMirror(device) ? 3.9 * f : 3.2 * f} />
      <Slider label="Object distance" value={u} min={3} max={Math.round((isMirror(device) ? 3.9 : 3.2) * f)} step={0.5} onChange={setU} format={(v) => `${v} cm`} left={`near the ${words(device).thing}`} right="far" />
    </Split>
    <Caption term={region}>{s.atInfinity ? 'The reflected or refracted rays come out parallel, so the image forms at infinity. It is highly enlarged.' : `The image forms ${lc1(imagePlace(device, s, f))}. It is ${natureText(s).toLowerCase()}.`}</Caption>
  </>;
}

/* ---------- Predict, then reveal ---------- */
const NATURE_OPTIONS = [
  { value: 'Real, inverted, diminished', label: 'Real, inverted, diminished' },
  { value: 'Real, inverted, same size', label: 'Real, inverted, same size' },
  { value: 'Real, inverted, enlarged', label: 'Real, inverted, enlarged' },
  { value: 'Real, inverted, highly enlarged', label: 'Real, inverted, highly enlarged (at infinity)' },
  { value: 'Virtual, erect, enlarged', label: 'Virtual, erect, enlarged' },
  { value: 'Virtual, erect, diminished', label: 'Virtual, erect, diminished' },
];

export function PredictStep({ device, f = 15, cases, photo }) {
  const list = cases || presets(device);
  const [which, setWhich] = useState(list[0][0]);
  const [picked, setPicked] = useState(null);
  const [shown, setShown] = useState(false);
  const k = list.find(([n]) => n === which)[1];
  const u = Math.round(k * f * 2) / 2;
  const s = solveBench(device, u, f);
  const answer = natureText(s);
  const options = device === 'concave-mirror' || device === 'convex-lens' ? NATURE_OPTIONS : NATURE_OPTIONS.filter((o) => o.value !== 'Real, inverted, highly enlarged');
  const choose = (v) => { setWhich(v); setPicked(null); setShown(false); };
  return <>
    <Prompt kicker="Predict">Pick an object position. Predict the image, then reveal the ray diagram.</Prompt>
    <Segments label="Object position" value={which} onChange={choose} options={list.map(([n]) => ({ value: n, label: n }))} />
    <Choices options={options} picked={picked} answer={answer} revealed={shown} onPick={setPicked} label="Predicted image" />
    <Row><Button disabled={!picked || shown} onClick={() => setShown(true)}>Reveal</Button>{shown && <Button ghost onClick={() => { setPicked(null); setShown(false); }}>Try again</Button>}</Row>
    <Split side={<Photo photo={photo} maxHeight={200} />}>
      <OpticalBench device={device} u={u} f={f} rays={shown ? (isMirror(device) ? ['parallel', 'focus'] : ['parallel', 'centre']) : []} showImage={shown} marks={defaultMarks(device)} />
    </Split>
    {shown ? <Caption tone={picked === answer ? 'good' : 'warn'} term={picked === answer ? 'Correct' : `Not quite: ${answer.toLowerCase()}`}>The image forms {lc1(imagePlace(device, s, f))}.</Caption>
      : <Caption term={which}>Think about where the object is compared with {words(device).F} and {words(device).C}.</Caption>}
  </>;
}

/* ---------- The rays you can draw ---------- */
export function rayRules(device) {
  const m = isMirror(device);
  if (device === 'concave-mirror') return [
    { id: 'parallel', label: 'Parallel to axis', rule: 'A ray parallel to the principal axis passes through the principal focus F after reflection.' },
    { id: 'focus', label: 'Through F', rule: 'A ray passing through F comes out parallel to the principal axis after reflection.' },
    { id: 'centre', label: 'Through C', rule: 'A ray passing through the centre of curvature C hits the mirror along the normal and reflects back along the same path.' },
    { id: 'pole', label: 'At the pole', rule: 'A ray striking the pole P at an angle reflects at the same angle on the other side of the principal axis.' },
  ];
  if (device === 'convex-mirror') return [
    { id: 'parallel', label: 'Parallel to axis', rule: 'A ray parallel to the principal axis reflects so that it appears to come from F behind the mirror.' },
    { id: 'focus', label: 'Towards F', rule: 'A ray heading towards F behind the mirror comes out parallel to the principal axis.' },
    { id: 'centre', label: 'Towards C', rule: 'A ray heading towards C behind the mirror reflects back along the same path.' },
    { id: 'pole', label: 'At the pole', rule: 'A ray striking the pole P reflects at the same angle on the other side of the principal axis.' },
  ];
  if (device === 'convex-lens') return [
    { id: 'parallel', label: 'Parallel to axis', rule: 'A ray parallel to the principal axis passes through the principal focus F₂ on the other side.' },
    { id: 'focus', label: 'Through F₁', rule: 'A ray passing through the principal focus F₁ comes out parallel to the principal axis.' },
    { id: 'centre', label: 'Through O', rule: 'A ray passing through the optical centre O goes straight on without bending.' },
  ];
  return m ? [] : [
    { id: 'parallel', label: 'Parallel to axis', rule: 'A ray parallel to the principal axis spreads out so that it appears to come from F₁ on the same side.' },
    { id: 'focus', label: 'Towards F₂', rule: 'A ray heading towards F₂ comes out parallel to the principal axis.' },
    { id: 'centre', label: 'Through O', rule: 'A ray passing through the optical centre O goes straight on without bending.' },
  ];
}

export function RayRulesStep({ device, f = 15, u, photo }) {
  const rules = rayRules(device);
  const [ray, setRay] = useState(rules[0].id);
  const r = rules.find((x) => x.id === ray);
  const uu = u ?? Math.round(2.6 * f);
  return <>
    <Prompt kicker="Explore">Tap a ray to see how the {words(device).thing} sends it.</Prompt>
    <Segments label="Ray" value={ray} onChange={setRay} options={rules.map((x) => ({ value: x.id, label: x.label }))} />
    <Split side={<Photo photo={photo} maxHeight={200} />}>
      <OpticalBench device={device} u={uu} f={f} rays={[ray]} showImage={false} marks={defaultMarks(device)} />
    </Split>
    <Caption term={r.label}>{r.rule}</Caption>
  </>;
}

/* ---------- Build the ray diagram: two rays locate the image ---------- */
export function BuildRaysStep({ device, f = 15, start, photo, prompt }) {
  const rules = rayRules(device);
  const [u, setU] = useState(Math.round((start ?? (isMirror(device) ? 2.6 : 2.6)) * f));
  const [on, setOn] = useState([]);
  const toggle = (id) => setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  const s = solveBench(device, u, f);
  const ready = on.length >= 2;
  return <>
    <Prompt kicker="Try">{prompt || <>Add any <b>two</b> rays from the tip of the object. The image forms where they meet{s.nature === 'virtual' ? ' (or appear to meet)' : ''}.</>}</Prompt>
    <Row>{rules.map((x) => <Button key={x.id} ghost={!on.includes(x.id)} onClick={() => toggle(x.id)}>
      <span style={{ display: 'inline-block', width: 12, height: 3, background: RAY_COLORS[x.id], marginRight: 6, verticalAlign: 'middle' }} />{x.label}</Button>)}
    </Row>
    <Split side={<><Readout items={[['Rays drawn', `${on.length}`], ['Image', ready ? imagePlace(device, s, f) : 'add 2 rays'], ['Nature', ready ? natureText(s) : '—']]} /><Photo photo={photo} maxHeight={200} /></>}>
      <OpticalBench device={device} u={u} f={f} rays={on} showImage={ready} marks={defaultMarks(device)} onU={setU} uMin={3} uMax={isMirror(device) ? 3.9 * f : 3.2 * f} />
    </Split>
    {ready ? <Caption term={s.nature === 'virtual' ? 'Virtual image' : 'Real image'}>
      {s.nature === 'virtual' ? 'The rays spread out after the ' + words(device).thing + '. Their dashed backward extensions meet, so the image cannot be caught on a screen.' : 'The rays really meet here, so this image can be caught on a screen.'} Drag the object to see the rays change.
    </Caption> : <Caption term={on.length ? rules.find((x) => x.id === on[0]).label : 'Two rays are enough'}>{on.length ? rules.find((x) => x.id === on[0]).rule : 'Any two of these rays from the same point meet at the image of that point.'}</Caption>}
  </>;
}

/* ---------- Parts: pole, centre of curvature, focus ---------- */
export function PartsStep({ device, f = 15, parts, photo }) {
  const [part, setPart] = useState(parts[0].id);
  const p = parts.find((x) => x.id === part);
  return <>
    <Prompt kicker="Explore">Tap a term to find it on the diagram.</Prompt>
    <Segments label="Term" value={part} onChange={setPart} options={parts.map((x) => ({ value: x.id, label: x.label }))} />
    <Split side={<Photo photo={photo} maxHeight={220} />}>
      <OpticalBench device={device} u={2.6 * f} f={f} beam={p.beam} rays={[]} showImage={false} showObject={false} marks={defaultMarks(device)} highlight={p.mark} />
    </Split>
    <Caption term={p.term || p.label}>{p.text}</Caption>
  </>;
}

/* ---------- Focus a parallel beam on paper (Activities 9.2 and 9.11) ---------- */
export function BeamStep({ device, f = 15, photo, prompt }) {
  const mirror = isMirror(device);
  const [d, setD] = useState(Math.round(f * 1.8));
  const pos = mirror ? -d : d;
  const sharp = Math.abs(d - f) <= 0.6;
  return <>
    <Prompt kicker="Try">{prompt || 'Move the paper until the spot of sunlight is smallest and brightest.'}</Prompt>
    <Split side={<Photo photo={photo} maxHeight={240} />}>
      <OpticalBench device={device} f={f} beam beamRays={7} screen={pos} marks={mirror ? ['P', 'F'] : ['O', 'F']} />
      <Slider label={`Paper distance from the ${mirror ? 'mirror' : 'lens'}`} value={d} min={Math.round(f * 0.3)} max={Math.round(f * 1.9)} onChange={setD} format={(v) => `${v} cm`} left="near" right="far" />
    </Split>
    <Caption term={sharp ? 'Principal focus' : 'Spot is blurred'}>{sharp
      ? `All the rays meet at one point, ${f} cm from the ${mirror ? 'mirror' : 'lens'}. This sharp bright spot is the image of the Sun. The distance is the focal length.`
      : `The rays have not met yet${d > f ? ' – they crossed and spread out again' : ''}. Keep moving the paper.`}</Caption>
  </>;
}

/* ---------- New Cartesian sign convention ---------- */
export function SignStep({ device, f = 15, u = 30, photo }) {
  const s = solveBench(device, u, f);
  const mirror = isMirror(device);
  const qs = [
    { id: 'u', label: 'Object distance u', sign: s.u < 0 ? '−' : '+', why: 'The object is to the left of the ' + (mirror ? 'pole' : 'optical centre') + ', so u is negative.' },
    { id: 'f', label: 'Focal length f', sign: s.f < 0 ? '−' : '+', why: s.f < 0 ? `The focus of a ${device.replace('-', ' ')} is on the left, so f is negative.` : `The focus of a ${device.replace('-', ' ')} is on the right, so f is positive.` },
    { id: 'v', label: 'Image distance v', sign: s.v < 0 ? '−' : '+', why: s.v < 0 ? 'The image forms on the left, so v is negative.' : 'The image forms on the right, so v is positive.' },
    { id: 'h', label: 'Image height h′', sign: s.m < 0 ? '−' : '+', why: s.m < 0 ? 'The image is below the axis (inverted), so h′ is negative.' : 'The image is above the axis (erect), so h′ is positive.' },
  ];
  const [ans, setAns] = useState({});
  const [last, setLast] = useState(null);
  const pick = (id, sign) => { setAns({ ...ans, [id]: sign }); setLast(id); };
  const done = qs.every((q) => ans[q.id] === q.sign);
  const lq = qs.find((q) => q.id === last);
  return <>
    <Prompt kicker="Think">Distances to the right of {mirror ? 'P' : 'O'} are +, to the left are −. Up is +, down is −. Give each sign.</Prompt>
    <Split side={<><div className="lt-stack">{qs.map((q) => <div key={q.id} className="lt-sign-row">
      <span>{q.label}</span>
      <span className="lt-choices lt-sign-btns">{['+', '−'].map((g) => <button key={g} type="button" aria-label={`${q.label}: ${g === '+' ? 'positive' : 'negative'}`} aria-pressed={ans[q.id] === g}
        className={ans[q.id] === g ? (g === q.sign ? 'right' : 'wrong') : ''} onClick={() => pick(q.id, g)}>{g}</button>)}</span>
    </div>)}</div><Photo photo={photo} maxHeight={180} /></>}>
      <OpticalBench device={device} u={u} f={f} rays={mirror ? ['parallel', 'focus'] : ['parallel', 'centre']} marks={defaultMarks(device)} signs measures={done} />
    </Split>
    {done ? <Caption term="All signs correct">u = {fmt(s.u, 0)} cm, f = {fmt(s.f, 0)} cm, v = {fmt(s.v)} cm, and h′ is {s.m < 0 ? 'negative' : 'positive'}.</Caption>
      : lq ? <Caption tone={ans[lq.id] === lq.sign ? 'good' : 'warn'} term={ans[lq.id] === lq.sign ? `${lq.label}: ${lq.sign}` : 'Look again'}>{ans[lq.id] === lq.sign ? lq.why : `Where is it measured from ${mirror ? 'P' : 'O'}: left or right, above or below?`}</Caption>
      : <Caption term="Origin">The {words(device).centre} is the origin. Light from the object travels from left to right.</Caption>}
  </>;
}

/* ---------- Formula readout while dragging ---------- */
export function FormulaStep({ device, f = 15, start = 2.4, photo, focus = 'formula' }) {
  const [u, setU] = useState(Math.round(start * f));
  const H = 6;
  const s = solveBench(device, u, f, H);
  const mirror = isMirror(device);
  const inv = (x) => (Number.isFinite(x) ? fmt(1 / x, 4) : '0');
  const formula = mirror
    ? <><b>Mirror formula</b>1/v + 1/u = 1/f &nbsp;→&nbsp; 1/v = 1/f − 1/u = 1/({fmt(s.f, 0)}) − 1/({fmt(s.u, 0)}) = {inv(s.v)} &nbsp;→&nbsp; v = {fmt(s.v)} cm</>
    : <><b>Lens formula</b>1/v − 1/u = 1/f &nbsp;→&nbsp; 1/v = 1/f + 1/u = 1/({fmt(s.f, 0)}) + 1/({fmt(s.u, 0)}) = {inv(s.v)} &nbsp;→&nbsp; v = {fmt(s.v)} cm</>;
  const mag = mirror
    ? <><b>Magnification</b>m = h′/h = −v/u = −({fmt(s.v)}) / ({fmt(s.u, 0)}) = {fmt(s.m, 2)}</>
    : <><b>Magnification</b>m = h′/h = v/u = ({fmt(s.v)}) / ({fmt(s.u, 0)}) = {fmt(s.m, 2)}</>;
  return <>
    <Prompt kicker="Try">{focus === 'formula' ? 'Drag the object. The formula finds the image distance v for each object distance u.' : 'Drag the object. Compare the image height with the object height.'}</Prompt>
    <OpticalBench device={device} u={u} f={f} h={H} rays={mirror ? ['parallel', 'focus'] : ['parallel', 'centre']} marks={defaultMarks(device)} onU={setU} uMin={3} uMax={mirror ? 3.9 * f : 3.2 * f} measures />
    <Slider label="Object distance" value={u} min={3} max={Math.round((mirror ? 3.9 : 3.2) * f)} step={0.5} onChange={setU} format={(v) => `${v} cm`} />
    <p className="lt-formula">{focus === 'formula' ? formula : mag}</p>
    <Split side={<Photo photo={photo} maxHeight={170} />}>
      <Readout items={[['u', `${fmt(s.u, 1)} cm`], ['v', `${fmt(s.v)} cm`], ['f', `${fmt(s.f, 0)} cm`], ['h', `+${H.toFixed(1)} cm`], ['h′', Number.isFinite(s.m) ? `${fmt(s.m * H)} cm` : '∞'], ['m', fmt(s.m, 2)]]} cols={3} />
    </Split>
    <Caption term={focus === 'formula' ? (s.v < 0 ? 'v is negative' : 'v is positive') : (Math.abs(s.m) > 1 ? '|m| > 1: enlarged' : Math.abs(s.m) < 1 ? '|m| < 1: diminished' : 'm = 1: same size')}>
      {focus === 'formula'
        ? (s.atInfinity ? 'Here 1/v is zero: the image is at infinity.' : `${s.v < 0 ? 'The image is on the left' : 'The image is on the right'} of ${mirror ? 'P' : 'O'}, so it is ${s.nature}.`)
        : (s.m < 0 ? 'm is negative, so the image is inverted and real.' : 'm is positive, so the image is erect and virtual.')}
    </Caption>
  </>;
}

/* ---------- Worked NCERT example: choose, then check on the bench ---------- */
export function ExampleStep({ device, u, f, h = 4, scale, unit = 'cm', question, options, answer, working, photo, term }) {
  const [picked, setPicked] = useState(null);
  const [shown, setShown] = useState(false);
  const mirror = isMirror(device);
  return <>
    <Prompt kicker="Think">{question}</Prompt>
    <Choices options={options} picked={picked} answer={answer} revealed={shown} onPick={setPicked} />
    <Row><Button disabled={!picked || shown} onClick={() => setShown(true)}>Check</Button>{shown && <Button ghost onClick={() => { setPicked(null); setShown(false); }}>Try again</Button>}</Row>
    <Split side={<Photo photo={photo} maxHeight={200} />}>
      <OpticalBench device={device} u={u} f={f} h={h} scale={scale} rays={shown ? (mirror ? ['parallel', 'focus'] : ['parallel', 'centre']) : []} showImage={shown} marks={defaultMarks(device)} measures={shown} unit={unit} />
    </Split>
    {shown ? <><p className="lt-formula">{working}</p><Caption tone={picked === answer ? 'good' : 'warn'} term={picked === answer ? 'Correct' : 'Check the signs'}>{term}</Caption></>
      : <Caption term="Use the sign convention">Write u, v and f with their signs before you put them in the formula.</Caption>}
  </>;
}
