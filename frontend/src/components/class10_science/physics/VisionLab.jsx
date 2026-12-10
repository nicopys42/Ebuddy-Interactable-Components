import React, { useState } from 'react';
import './OpticsLabs.css';

const MODES = {
  eye: 'human-eye', accommodation: 'accommodation', defects: 'defects', prism: 'prism',
  dispersion: 'dispersion', atmosphere: 'atmosphere', scattering: 'scattering', sky: 'sky', tyndall: 'tyndall',
};

export default function VisionLab({ topicId }) {
  const mode = MODES[topicId] || 'eye';
  const [focus, setFocus] = useState('near');
  const [defect, setDefect] = useState('myopia');
  const [corrected, setCorrected] = useState(true);
  const [angle, setAngle] = useState(42);
  const [particles, setParticles] = useState(45);
  const near = focus === 'near';
  const isVision = ['eye','accommodation','defects'].includes(mode);
  const isPrism = ['prism','dispersion'].includes(mode);
  const title = isVision ? mode === 'defects' ? 'Vision defects and correction' : mode === 'accommodation' ? 'Accommodation of the eye' : 'Explore the human eye' : isPrism ? 'Refraction and dispersion through a prism' : mode === 'atmosphere' ? 'Atmospheric refraction' : 'Scattering of light';
  return <section className="optics-lab" aria-label={title}>
    <div className="optics-lab-heading"><div><span className="optics-eyebrow">CHAPTER 10 · VISUAL MODEL</span><h2>{title}</h2><p>{isVision ? 'Follow light through the eye and observe where a focused image forms.' : isPrism ? 'Change the prism incidence angle and observe the separated colours.' : 'Explore how the atmosphere changes the path and scattering of light.'}</p></div><span className="optics-formula">{isVision ? 'Focus on retina' : isPrism ? 'White light → spectrum' : 'Short λ scatters more'}</span></div>
    {isVision ? <EyeDiagram mode={mode} near={near} defect={defect} corrected={corrected} /> : isPrism ? <PrismDiagram angle={angle} /> : <AtmosphereDiagram particles={particles} mode={mode} />}
    <div className="optics-controls">
      {isVision && <>
        {mode !== 'defects' && <label>Object distance<select value={focus} onChange={e=>setFocus(e.target.value)}><option value="near">Near object</option><option value="far">Distant object</option></select></label>}
        {mode === 'defects' && <><label>Vision condition<select value={defect} onChange={e=>setDefect(e.target.value)}><option value="myopia">Myopia (near-sighted)</option><option value="hypermetropia">Hypermetropia (far-sighted)</option><option value="presbyopia">Presbyopia (reduced accommodation)</option></select></label><label>Correction<select value={corrected?'yes':'no'} onChange={e=>setCorrected(e.target.value==='yes')}><option value="yes">Corrective lens on</option><option value="no">Corrective lens off</option></select></label></>}
      </>}
      {isPrism && <label>Angle of incidence <output>{angle}°</output><input type="range" min="25" max="60" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label>}
      {!isVision && !isPrism && <label>Atmospheric particles <output>{particles}%</output><input type="range" min="10" max="90" value={particles} onChange={e=>setParticles(Number(e.target.value))}/></label>}
    </div>
    <p className="optics-explanation">{isVision ? mode === 'defects' ? defect === 'myopia' ? `In myopia, distant light focuses in front of the retina. A concave lens ${corrected?'diverges the rays before they enter the eye, moving the focus back onto the retina.':'is needed to move the focus back onto the retina.'}` : defect === 'hypermetropia' ? `In hypermetropia, near light would focus behind the retina. A convex lens ${corrected?'converges rays before they enter the eye, moving the focus onto the retina.':'is used to bring the focus forward onto the retina.'}` : `With presbyopia, accommodation becomes weaker. A suitable convex reading lens helps focus near objects on the retina. ${corrected?'Correction is shown.':'Select the corrective lens to compare.'}` : `The ciliary muscles change the eye lens curvature. For a ${near?'near':'distant'} object, the lens becomes ${near?'more curved with shorter focal length':'flatter with longer focal length'} so the image stays on the retina.` : isPrism ? `A prism refracts each wavelength by a slightly different amount. Violet bends more than red; the incidence angle is ${angle}° in this schematic model.` : mode === 'atmosphere' ? 'Changing air density bends starlight gradually. We see the star along the direction the light finally enters our eye, so its apparent position is shifted.' : `Tiny particles scatter shorter wavelengths more strongly. The slider changes the illustrative particle density (${particles}%). The diagram is qualitative, not a quantitative atmospheric model.`}</p>
  </section>;
}

function EyeDiagram({ mode, near, defect, corrected }) {
  const focusX = mode === 'defects' && !corrected ? defect === 'myopia' ? 548 : defect === 'hypermetropia' ? 718 : 625 : 683;
  const label = mode === 'defects' && !corrected ? defect === 'myopia' ? 'focus before retina' : 'focus behind retina' : 'image on retina';
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`Eye cross-section showing ${label}`}><defs><marker id="eye-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="#ffd477"/></marker></defs><rect width="840" height="410" rx="18" fill="#111b37"/><path d="M260 82 C420 25 690 60 720 205 C690 350 420 385 260 328 Q218 205 260 82Z" fill="#152b4d" stroke="#82dbf3" strokeWidth="4"/><path d="M260 82 Q210 205 260 328" fill="none" stroke="#a8efff" strokeWidth="13"/><path d="M300 145 Q348 205 300 265" fill="none" stroke="#bd9cff" strokeWidth={near?8:4}/><ellipse cx="360" cy="205" rx={near?25:38} ry={near?62:43} fill="#7ed9ff" fillOpacity=".24" stroke="#a8e8ff" strokeWidth="3"/><path d="M683 95 Q716 205 683 315" fill="none" stroke="#ff929b" strokeWidth="8"/>
    <text x="70" y="198" className="lab-label">Light rays</text><line x1="82" y1="145" x2="295" y2="185" stroke="#ffd477" strokeWidth="3" markerEnd="url(#eye-arrow)"/><line x1="82" y1="265" x2="295" y2="225" stroke="#ffd477" strokeWidth="3" markerEnd="url(#eye-arrow)"/><line x1="325" y1="185" x2={focusX} y2="205" stroke="#61eff1" strokeWidth="3"/><line x1="325" y1="225" x2={focusX} y2="205" stroke="#61eff1" strokeWidth="3"/>
    {mode==='defects'&&corrected&&<path d="M315 146 Q350 205 315 264" fill="none" stroke={defect==='myopia'?'#73d9ff':'#ffd477'} strokeWidth="4" strokeDasharray="7 5"/>}
    <text x="224" y="57" className="lab-label muted">Cornea</text><text x="331" y="120" className="lab-label muted">Eye lens</text><text x="692" y="82" className="lab-label muted">Retina</text><text x="360" y="300" className="lab-label muted">Iris / pupil</text><circle cx={focusX} cy="205" r="6" fill="#fff16b"/><text x={Math.min(focusX+12,715)} y="235" className="lab-angle">{label}</text><text x="480" y="368" className="lab-label muted">Optic nerve</text><path d="M680 310 Q740 350 795 332" fill="none" stroke="#ff929b" strokeWidth="7"/><text x="438" y="48" className="lab-label muted">{near?'Near focus: lens more curved':'Distant focus: lens flatter'}</text></svg></div>;
}

function PrismDiagram({ angle }) {
  const spread = 18 + (angle - 25) * .65;
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label={`White light disperses through a prism at ${angle} degrees`}><rect width="840" height="410" rx="18" fill="#111b37"/><polygon points="390,95 530,300 250,300" fill="#63cfff" fillOpacity=".2" stroke="#a2eaff" strokeWidth="4"/><line x1="70" y1="196" x2="345" y2="196" stroke="#fff4d4" strokeWidth="7"/><text x="80" y="170" className="lab-label">White light</text><line x1="345" y1="196" x2="430" y2="244" stroke="#fff4d4" strokeWidth="6"/>{[['#ff4c55',0],['#ffad45',1],['#ffe66c',2],['#58dc7c',3],['#4ed6ff',4],['#557bff',5],['#c47aff',6]].map(([color,index])=><line key={color} x1="430" y1="244" x2="790" y2={244+spread*(index-3)} stroke={color} strokeWidth="4"/>)}<text x="440" y="335" className="lab-label muted">Glass prism</text><text x="705" y="165" className="lab-label">Spectrum</text></svg></div>;
}

function AtmosphereDiagram({ particles, mode }) {
  const stars = Array.from({length:12},(_,i)=>({x:115+(i*57)%610,y:70+(i*43)%90}));
  return <div className="optics-diagram-wrap"><svg viewBox="0 0 840 410" role="img" aria-label="Light scattering and atmospheric refraction illustration"><rect width="840" height="410" rx="18" fill="#10182f"/><path d="M0 250 Q170 220 330 255 T650 240 T840 250 V410 H0Z" fill="#2e4973" opacity=".55"/><path d="M0 315 Q180 288 360 318 T720 306 T840 315" stroke="#6ca4df" strokeWidth="3" fill="none"/>{stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r="3" fill="#fff5bc"/>)}<circle cx="730" cy="110" r="36" fill="#ffad67"/><path d="M730 110 Q530 90 390 190 Q250 278 100 300" fill="none" stroke="#ffd379" strokeWidth="4"/><path d="M730 110 L100 300" fill="none" stroke="#ffd379" strokeDasharray="7 8" strokeOpacity=".45" strokeWidth="2"/>{Array.from({length:Math.round(particles/5)},(_,i)=><circle key={i} cx={210+(i*83)%440} cy={128+(i*47)%100} r="3" fill="#8fd6ff" opacity=".65"/>)}<text x="42" y="355" className="lab-label">Observer</text><text x="665" y="175" className="lab-label">Sun / star</text><text x="338" y="350" className="lab-label muted">{mode==='atmosphere'?'Changing air layers bend the ray':'Atmospheric particles scatter blue light more strongly'}</text></svg></div>;
}
