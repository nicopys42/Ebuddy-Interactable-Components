import React, { useMemo, useState } from 'react';
import { calculatePrismRefraction, calculateRayleighScatteringRatio } from './opticsCalculations.js';
import { calculateAtmosphericRefraction } from '../../../services/physics/atmosphereCalculations.js';
import './OpticsLabs.css';
import SimulationCheck from '../../physics-studio/SimulationCheck.jsx';

const TOPIC_MODE = {
  'human-eye': 'eye', 'power-of-accommodation': 'accommodation', 'defects-of-vision': 'defects',
  'refraction-through-prism': 'prism', 'dispersion-white-light': 'dispersion',
  'atmospheric-refraction': 'atmosphere', 'scattering-of-light': 'scattering',
  'blue-sky-scattering': 'sky', 'tyndall-effect': 'tyndall',
};

export default function VisionLab({ topicId, onSimulationActivity }) {
  const mode = TOPIC_MODE[topicId] || 'eye';
  const [focus, setFocus] = useState('near');
  const [defect, setDefect] = useState('myopia');
  const [corrected, setCorrected] = useState(false);
  const [incidentAngle, setIncidentAngle] = useState(42);
  const [prismRotation, setPrismRotation] = useState(0);
  const [particles, setParticles] = useState(40);
  const [wavelength, setWavelength] = useState('blue');
  const [solarAltitude, setSolarAltitude] = useState(45);
  const [airLayers, setAirLayers] = useState(50);
  const [particleType, setParticleType] = useState('colloid');
  const [atmosphereEffect, setAtmosphereEffect] = useState('star-position');
  const near = focus === 'near';
  const isEye = ['eye', 'accommodation', 'defects'].includes(mode);
  const isPrism = ['prism', 'dispersion'].includes(mode);
  const effectiveAngle = Math.max(30, Math.min(65, incidentAngle + prismRotation * 0.5));
  const red = calculatePrismRefraction({ incidentAngle: effectiveAngle, prismIndex: 1.514 });
  const violet = calculatePrismRefraction({ incidentAngle: effectiveAngle, prismIndex: 1.532 });
  const spectrum = [
    { color: '#bd4d47', index: 1.514 }, { color: '#bd7540', index: 1.517 }, { color: '#b39a48', index: 1.519 },
    { color: '#56866a', index: 1.522 }, { color: '#4d8490', index: 1.526 }, { color: '#586d9b', index: 1.529 }, { color: '#765e91', index: 1.532 },
  ].map((entry) => ({ ...entry, ray: calculatePrismRefraction({ incidentAngle: effectiveAngle, prismIndex: entry.index }) }));
  const scatteringRatio = calculateRayleighScatteringRatio({});
  const atmosphericResult = calculateAtmosphericRefraction({ trueElevationDeg: Math.max(0.1, solarAltitude), densityChange: airLayers });
  const title = titleFor(mode);
  const check = checkFor(mode);

  return (
    <section className="optics-lab vision-lab" aria-label={title}>
      <div className="optics-lab-heading">
        <div><span className="optics-eyebrow">CLASS 10 · THE HUMAN EYE AND LIGHT</span><h2>{title}</h2><p>{isEye ? 'Follow a ray through the eye and see where it comes to a focus.' : isPrism ? 'Compare the paths of red and violet light through a glass prism.' : 'Change one condition and see how light in the atmosphere responds.'}</p></div>
        <span className="optics-formula">{isEye ? 'Image on retina' : isPrism ? 'nᵥ > nᵣ' : mode === 'atmosphere' ? 'Air density changes with height' : 'Scattering ∝ 1/λ⁴'}</span>
      </div>

      {isEye ? <EyeDiagram mode={mode} near={near} defect={defect} corrected={corrected} />
        : isPrism ? <PrismDiagram effectiveAngle={effectiveAngle} prismRotation={prismRotation} red={red} violet={violet} spectrum={spectrum} />
          : <AtmosphereDiagram mode={mode} particles={particles} wavelength={wavelength} solarAltitude={solarAltitude} airLayers={airLayers} particleType={particleType} atmosphereEffect={atmosphereEffect} scatteringRatio={scatteringRatio} />}

      <div className="optics-controls">
        {isEye && mode !== 'defects' && <label>Object<select value={focus} onChange={(event) => setFocus(event.target.value)}><option value="near">Near</option><option value="far">Distant</option></select></label>}
        {mode === 'defects' && <>
          <label>Condition<select value={defect} onChange={(event) => setDefect(event.target.value)}><option value="myopia">Myopia</option><option value="hypermetropia">Hypermetropia</option><option value="presbyopia">Presbyopia</option></select></label>
          <label>Corrective lens<select value={corrected ? 'yes' : 'no'} onChange={(event) => setCorrected(event.target.value === 'yes')}><option value="no">Off</option><option value="yes">On</option></select></label>
        </>}
        {isPrism && <>
          <RangeControl label="Angle of incidence" value={incidentAngle} unit="°" min={30} max={60} onChange={setIncidentAngle} />
          <RangeControl label="Rotate prism" value={prismRotation} unit="°" min={-8} max={8} onChange={setPrismRotation} />
        </>}
        {mode === 'atmosphere' && <>
          <label>Effect<select value={atmosphereEffect} onChange={(event) => setAtmosphereEffect(event.target.value)}><option value="star-position">Apparent star position</option><option value="twinkling">Twinkling of a star</option><option value="sunrise">Early sunrise and late sunset</option></select></label>
          <RangeControl label="True elevation" value={solarAltitude} unit="°" min={1} max={90} onChange={setSolarAltitude} />
          <RangeControl label="Change in air density by layer" value={airLayers} unit="%" min={0} max={100} onChange={setAirLayers} />
        </>}
        {mode === 'sky' && <RangeControl label="Sun above the horizon" value={solarAltitude} unit="°" min={0} max={90} onChange={setSolarAltitude} />}
        {mode === 'tyndall' && <label>What is in the beam?<select value={particleType} onChange={(event) => setParticleType(event.target.value)}><option value="solution">True solution · very small particles</option><option value="colloid">Colloid · visible scattering</option><option value="suspension">Suspension · larger particles</option></select></label>}
        {(mode === 'scattering' || mode === 'sky') && <>
          <RangeControl label="Airborne particles" value={particles} unit="relative" min={10} max={90} onChange={setParticles} />
          {mode === 'scattering' && <label>Light observed<select value={wavelength} onChange={(event) => setWavelength(event.target.value)}><option value="blue">Blue · 450 nm</option><option value="red">Red · 650 nm</option></select></label>}
        </>}
      </div>

      {isEye && <div className="optics-results">
        <Result label="Object" value={mode === 'defects' ? defect === 'myopia' ? 'Distant' : 'Near' : near ? 'Near' : 'Distant'} />
        <Result label="Focus" value={mode === 'defects' && !corrected ? defect === 'myopia' ? 'Before the retina' : 'Behind the retina' : 'On the retina'} />
        <Result label="Lens action" value={mode === 'defects' ? corrected ? defect === 'myopia' ? 'Concave lens' : 'Convex lens' : 'Correction off' : near ? 'More curved' : 'Flatter'} />
      </div>}
      {isPrism && <div className="optics-results">
        <Result label="Red · n = 1.514" value={red.totalInternalReflection ? 'Total internal reflection' : `deviation ${red.deviation.toFixed(1)}°`} />
        <Result label="Violet · n = 1.532" value={violet.totalInternalReflection ? 'Total internal reflection' : `deviation ${violet.deviation.toFixed(1)}°`} />
        <Result label="At second face" value={violet.secondInternalAngle.toFixed(1) + '° inside glass'} />
      </div>}
      {mode === 'scattering' && <div className="optics-results"><Result label="Rayleigh comparison" value={`Blue is scattered ≈ ${scatteringRatio.toFixed(1)}× as strongly as red`} /><Result label="Wavelength selected" value={wavelength === 'blue' ? '450 nm · short' : '650 nm · long'} /><Result label="Particle amount" value={`${particles}% relative`} /></div>}
      {mode === 'sky' && <div className="optics-results"><Result label="Sun position" value={solarAltitude === 0 ? 'At the horizon' : `${solarAltitude}° above horizon`} /><Result label="Short wavelength scattering" value={`${(scatteringRatio * particles / 100).toFixed(1)} relative units`} /></div>}
      {mode === 'atmosphere' && <div className="optics-results"><Result label="True elevation" value={`${solarAltitude}°`} /><Result label="Apparent elevation" value={`${(solarAltitude + atmosphericResult.refraction).toFixed(2)}°`} /><Result label="Atmospheric shift" value={`${atmosphericResult.refraction.toFixed(2)}°`} /></div>}
      {mode === 'tyndall' && <div className="optics-results"><Result label="Beam visibility" value={particleType === 'solution' ? 'Path is hard to see' : 'Path is visible from the side'} /><Result label="Particle scale" value={particleType === 'solution' ? 'Molecules' : particleType === 'colloid' ? 'Colloidal particles' : 'Suspended particles'} /></div>}

      <p className="optics-explanation">{explanationFor(mode, { near, defect, corrected, effectiveAngle, red, violet, airLayers, atmosphereEffect, solarAltitude, particles, particleType, scatteringRatio })}</p>
      <SimulationCheck topicId={topicId} onActivity={onSimulationActivity} {...check} />
    </section>
  );
}

function titleFor(mode) {
  return ({ eye: 'Inside the human eye', accommodation: 'How the eye accommodates', defects: 'Correcting vision', prism: 'Follow light through a prism', dispersion: 'Separate white light into colours', atmosphere: 'Why a star appears higher', scattering: 'Which colour scatters more?', sky: 'Why the sky looks blue', tyndall: 'See the Tyndall effect' })[mode];
}

function checkFor(mode) {
  if (mode === 'defects') return { question: 'Which lens is used to correct myopia?', choices: [{value:'concave',label:'Concave lens'}, {value:'convex',label:'Convex lens'}, {value:'plane',label:'Plane glass'}], answer: 'concave', explanation: 'A concave lens diverges incoming light before it enters the eye.' };
  if (mode === 'prism' || mode === 'dispersion') return { question: 'Which colour deviates more in a glass prism?', choices: [{value:'red',label:'Red'}, {value:'violet',label:'Violet'}, {value:'same',label:'They deviate equally'}], answer: 'violet', explanation: 'Glass has a larger refractive index for violet than for red light.' };
  if (mode === 'atmosphere') return { question: 'Why does a star appear higher than its actual position?', choices: [{value:'refraction',label:'Starlight bends through changing air layers'}, {value:'reflection',label:'Light reflects from the atmosphere'}, {value:'motion',label:'The star moves during the night'}], answer: 'refraction', explanation: 'Atmospheric refraction curves starlight as air density changes closer to Earth.' };
  if (mode === 'scattering' || mode === 'sky') return { question: 'Which visible colour is scattered more by very small air molecules?', choices: [{value:'blue',label:'Blue'}, {value:'red',label:'Red'}, {value:'equal',label:'Both equally'}], answer: 'blue', explanation: 'Rayleigh scattering is stronger at shorter wavelengths, so blue light is scattered more than red.' };
  if (mode === 'tyndall') return { question: 'In which mixture can the Tyndall effect make a light beam visible from the side?', choices: [{value:'colloid',label:'A colloid'}, {value:'true-solution',label:'A true solution'}, {value:'pure-water',label:'Pure water only'}], answer: 'colloid', explanation: 'Colloidal particles scatter enough light to make the beam path visible.' };
  if (mode === 'accommodation') return { question: 'What happens to the eye lens when focusing on a nearby object?', choices: [{value:'thicker',label:'It becomes more curved'}, {value:'flatter',label:'It becomes flatter'}, {value:'fixed',label:'It does not change'}], answer: 'thicker', explanation: 'Ciliary muscles make the eye lens more curved, shortening its focal length for near vision.' };
  return { question: 'Where should the eye form a focused image for clear vision?', choices: [{value:'retina',label:'On the retina'}, {value:'cornea',label:'On the cornea'}, {value:'behind',label:'Behind the eye'}], answer: 'retina', explanation: 'The eye lens focuses light onto the retina, where light-sensitive cells detect the image.' };
}

function explanationFor(mode, v) {
  if (mode === 'defects') {
    if (v.defect === 'myopia') return `In myopia, distant light focuses in front of the retina. A concave lens spreads the rays slightly before they enter the eye${v.corrected ? '; the eye then focuses them on the retina.' : '.'}`;
    if (v.defect === 'hypermetropia') return `In hypermetropia, light from a near object would focus behind the retina. A convex lens bends the rays together before they enter the eye${v.corrected ? '; the eye then focuses them on the retina.' : '.'}`;
    return `Presbyopia makes accommodation harder as the eye lens becomes less flexible. A suitable convex reading lens helps focus a near object on the retina${v.corrected ? '.' : '; turn the corrective lens on to compare.'}`;
  }
  if (mode === 'eye') return 'Light passes through the cornea and pupil. The eye lens focuses it on the retina; the optic nerve carries signals from the retina to the brain.';
  if (mode === 'accommodation') return `For a ${v.near ? 'near' : 'distant'} object, ciliary muscles change the curvature of the eye lens. The lens becomes ${v.near ? 'thicker, with a shorter focal length' : 'flatter, with a longer focal length'} so the image remains on the retina.`;
  if (mode === 'prism' || mode === 'dispersion') return v.red.totalInternalReflection || v.violet.totalInternalReflection
    ? 'At this setting, the ray reaches the second face above the critical angle, so it reflects inside instead of emerging. Increase the incidence angle to see the spectrum leave the prism.'
    : `The prism bends light at both faces. Violet light has a slightly larger refractive index than red, so it deviates more. The calculated red and violet deviations are ${v.red.deviation.toFixed(1)}° and ${v.violet.deviation.toFixed(1)}° for this setting.`;
  if (mode === 'atmosphere') return v.atmosphereEffect === 'sunrise'
    ? `The Sun is still just below the geometric horizon, but its rays curve through denser lower air into the eye. It can appear before actual sunrise and remain visible after actual sunset. Layer contrast is ${v.airLayers}%.`
    : v.atmosphereEffect === 'twinkling'
      ? `Changing air layers bend starlight by slightly different amounts from moment to moment. The apparent position shifts, making the star seem to twinkle. Layer contrast is ${v.airLayers}%.`
      : `Air becomes denser closer to Earth. The curved ray makes a star appear higher than its true position. The layer slider changes the strength of this illustrative curvature (${v.airLayers}%).`;
  if (mode === 'tyndall') return v.particleType === 'solution' ? 'Particles in a true solution are too small to make the side-scattered beam visible in this classroom model.' : 'Colloidal particles scatter light, so the path of a beam can be seen from the side. This is the Tyndall effect.';
  if (mode === 'sky') return `Shorter blue wavelengths scatter more than red light. When the Sun is low (${v.solarAltitude}°), light travels through more atmosphere, so more blue is scattered out of the direct path and the Sun can look warmer in colour.`;
  return `For small particles, Rayleigh scattering varies approximately as 1/λ⁴. With these example wavelengths, blue light scatters about ${v.scatteringRatio.toFixed(1)} times as strongly as red light.`;
}

function RangeControl({ label, value, unit, min, max, onChange }) { return <label>{label}<output>{value} {unit}</output><input type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
function Result({ label, value }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function EyeDiagram({ mode, near, defect, corrected }) {
  const isUncorrectedDefect = mode === 'defects' && !corrected;
  const focusX = isUncorrectedDefect ? defect === 'myopia' ? 545 : 746 : 680;
  const label = isUncorrectedDefect ? defect === 'myopia' ? 'focus before retina' : 'focus behind retina' : 'image on retina';
  const lensWidth = near ? 24 : 37;
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Side view of an eye showing ${label}`}>
    <rect width="840" height="410" rx="18" fill="#f0eee5"/>
    <path d="M250 76 C390 28 670 55 718 205 C670 355 390 382 250 334 Q208 205 250 76Z" fill="#e8e9df" stroke="#72898b" strokeWidth="3"/>
    <path d="M250 76 Q200 205 250 334" fill="none" stroke="#71a5a1" strokeWidth="10"/>
    <path d="M295 143 Q345 205 295 267" fill="none" stroke="#8d775c" strokeWidth="3"/>
    <ellipse cx="350" cy="205" rx={lensWidth} ry="57" fill="#e1efec" stroke="#638f91" strokeWidth="3"/>
    <path d="M323 143 Q300 124 282 128 M323 267 Q300 286 282 282 M376 143 Q397 124 414 128 M376 267 Q397 286 414 282" fill="none" stroke="#ab7956" strokeWidth="3"/>
    <path d="M680 102 Q710 205 680 308" fill="none" stroke="#bb715f" strokeWidth="8"/>
    <path d="M680 308 Q735 355 805 330" fill="none" stroke="#bb715f" strokeWidth="7"/>
    <line x1="70" y1="168" x2="325" y2="185" stroke="#bd752b" strokeWidth="3"/><line x1="70" y1="242" x2="325" y2="225" stroke="#bd752b" strokeWidth="3"/>
    <line x1="375" y1="185" x2={focusX} y2="205" stroke="#287f88" strokeWidth="3"/><line x1="375" y1="225" x2={focusX} y2="205" stroke="#287f88" strokeWidth="3"/>
    {mode === 'defects' && corrected && <><path d="M304 145 Q330 205 304 265" fill="none" stroke={defect === 'myopia' ? '#5788ae' : '#bd752b'} strokeWidth="4"/><text x="282" y="117" className="lab-label muted">{defect === 'myopia' ? 'concave' : 'convex'} lens</text></>}
    <circle cx={focusX} cy="205" r="5" fill="#bd752b"/>
    <text x="198" y="59" className="lab-label muted">Cornea</text><text x="331" y="116" className="lab-label muted">Eye lens</text><text x="344" y="298" className="lab-label muted">Pupil & iris</text><text x="660" y="85" className="lab-label muted">Retina</text><text x="716" y="365" className="lab-label muted">Optic nerve</text>
    <text x={Math.min(focusX + 8, 718)} y="235" className="lab-label">{label}</text><text x="410" y="52" className="lab-label muted">Ciliary muscles {near ? 'contract; lens rounds' : 'relax; lens flattens'}</text>
  </svg></div>;
}

function PrismDiagram({ effectiveAngle, prismRotation, red, violet, spectrum }) {
  const exitY = 226;
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Prism ray tracing with incidence ${effectiveAngle} degrees; red deviation ${red.deviation?.toFixed(1) ?? 'total internal reflection'} degrees; violet deviation ${violet.deviation?.toFixed(1) ?? 'total internal reflection'} degrees`}>
    <rect width="840" height="410" rx="18" fill="#f0eee5"/>
    <g transform={`rotate(${prismRotation} 420 220)`}><polygon points="420,78 248,350 592,350" fill="#dce9e3" fillOpacity=".6" stroke="#668e8b" strokeWidth="3"/></g>
    <line x1="58" y1="193" x2="347" y2="193" stroke="#8b7c63" strokeWidth="5"/>
    <line x1="347" y1="193" x2="487" y2={exitY} stroke="#8b7c63" strokeWidth="4"/>
    {spectrum.map((item, index) => !item.ray.totalInternalReflection && <line key={item.color} x1="487" y1={exitY + index * .8} x2="790" y2={Math.min(390, exitY + Math.tan(item.ray.deviation * Math.PI / 180) * 150)} stroke={item.color} strokeWidth="3"/>)}
    <text x="65" y="170" className="lab-label">White light</text><text x="360" y="370" className="lab-label muted">Glass prism · apex 60°</text><text x="652" y="120" className="lab-label muted">Violet bends more</text>
    <text x="60" y="235" className="lab-label muted">Ray sketch, not to scale</text>
  </svg></div>;
}

function AtmosphereDiagram({ mode, particles, wavelength, solarAltitude, airLayers, particleType, atmosphereEffect, scatteringRatio }) {
  const blueIntensity = particles / 90;
  const isAtmosphere = mode === 'atmosphere';
  const isTyndall = mode === 'tyndall';
  const sunY = 210 - solarAltitude * 1.4;
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={isAtmosphere ? 'Starlight curves through layers of air and appears to come from a higher position' : isTyndall ? `Light beam visibility for ${particleType} particles` : 'Light scattering in the atmosphere'}>
    <defs><linearGradient id="sky-paper" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#cbdde2"/><stop offset="1" stopColor="#f0eee5"/></linearGradient></defs>
    <rect width="840" height="410" rx="18" fill={isTyndall ? '#e7e5dc' : 'url(#sky-paper)'}/>
    {isAtmosphere && atmosphereEffect === 'sunrise' ? <>
      {[0,1,2,3].map((layer)=><path key={layer} d={`M0 ${90+layer*48} Q420 ${72+layer*48} 840 ${90+layer*48}`} fill="none" stroke="#9bb7bb" strokeWidth="2" strokeDasharray="8 5"/>)}
      <path d="M690 285 Q550 245 430 218 Q260 188 100 188" fill="none" stroke="#bd752b" strokeWidth="4"/>
      <path d="M690 285L100 285" fill="none" stroke="#8d9591" strokeWidth="2" strokeDasharray="8 7"/>
      <circle cx="690" cy="285" r="31" fill="#c87853"/><path d="M0 286H840" stroke="#566d69" strokeWidth="3"/><path d="M100 286L100 226" stroke="#526b74" strokeWidth="3"/>
      <text x="637" y="335" className="lab-label">Sun below horizon</text><text x="125" y="222" className="lab-label muted">apparent Sun</text>
    </> : isAtmosphere ? <>
      {[0,1,2,3].map((layer)=><path key={layer} d={`M0 ${100+layer*48} Q420 ${80+layer*48} 840 ${100+layer*48}`} fill="none" stroke="#9bb7bb" strokeWidth="2" strokeDasharray="8 5"/>)}
      <circle cx="690" cy="85" r="7" fill="#fff" stroke="#b5a67c" strokeWidth="2"/><text x="670" y="65" className="lab-label muted">actual star</text>
      <path d={`M690 85 Q${580-airLayers*.45} ${125+airLayers*.3} 510 205 Q380 290 95 306`} fill="none" stroke="#bd752b" strokeWidth="4"/>
      {atmosphereEffect === 'twinkling' && <path d={`M690 88 Q${560-airLayers*.55} ${110+airLayers*.35} 505 210 Q370 282 95 306`} fill="none" stroke="#6687a0" strokeWidth="2" strokeDasharray="6 5"/>}
      <path d="M690 85L95 306" fill="none" stroke="#8d9591" strokeWidth="2" strokeDasharray="8 7"/>
      <path d="M95 306L95 246" stroke="#526b74" strokeWidth="3"/><text x="40" y="350" className="lab-label">Observer</text><text x="130" y="236" className="lab-label muted">apparent direction</text>
    </> : isTyndall ? <>
      <path d="M82 205H743" stroke="#c2a45f" strokeOpacity={particleType === 'solution' ? '.3' : '.58'} strokeWidth={particleType === 'suspension' ? '34' : '20'}/>
      <path d="M82 205H743" stroke="#fff8df" strokeWidth="5"/>
      <rect x="80" y="130" width="42" height="150" rx="9" fill="#59676b"/><circle cx="122" cy="205" r="22" fill="#fff9dd" stroke="#59676b" strokeWidth="4"/>
      {particleType !== 'solution' && Array.from({length:28},(_,i)=><circle key={i} cx={210+(i*71)%460} cy={165+(i*37)%82} r={particleType==='colloid'?3:5} fill="#fff" opacity=".78"/>)}
      <text x="275" y="320" className="lab-label">Side view of beam: {particleType === 'solution' ? 'path hard to see' : 'scattered light makes path visible'}</text>
    </> : <>
      <path d="M0 295Q210 255 420 300T840 285V410H0Z" fill="#a6b7aa"/>
      <circle cx="710" cy={Math.max(68, sunY)} r="33" fill={solarAltitude < 15 ? '#c87853' : '#d4a65a'}/>
      <path d={`M710 ${Math.max(68,sunY)}L160 282`} stroke="#d3b975" strokeWidth="4" strokeOpacity=".55"/>
      {Array.from({length:22},(_,i)=><circle key={i} cx={185+(i*67)%470} cy={114+(i*41)%140} r="3" fill="#588daa" opacity={blueIntensity*.7}/>)}
      <path d="M640 125Q440 150 245 220" fill="none" stroke="#5089a2" strokeWidth="3"/>
      <path d="M650 130Q475 180 300 235" fill="none" stroke="#c67850" strokeWidth="2" strokeDasharray="7 6"/>
      <text x="52" y="340" className="lab-label muted">Observer</text><text x="665" y={Math.max(45, sunY-44)} className="lab-label">Sun</text>
      <text x="290" y="355" className="lab-label muted">Blue light scatters across the sky; red light travels farther</text>
    </>}
    {isAtmosphere && <text x="250" y="368" className="lab-label muted">Layer density contrast: {airLayers}% · schematic ray path</text>}
    {!isAtmosphere && !isTyndall && <text x="55" y="70" className="lab-label muted">Blue scatters about {scatteringRatio.toFixed(1)}× more than red</text>}
    {mode === 'scattering' && <text x="600" y="380" className="lab-label">Selected: {wavelength} · {particles}% particles</text>}
  </svg></div>;
}
