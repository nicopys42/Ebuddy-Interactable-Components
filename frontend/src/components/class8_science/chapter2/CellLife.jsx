import React, { useId } from 'react';
import { Playback, Scene, useTimeline } from './LabControls.jsx';

function Mitochondrion({ x, y, angle, active = false }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <path d="M-29 1 C-27 -19 -4 -17 9 -11 C26 -7 32 -2 29 6 C24 20 4 14 -9 13 C-20 14 -31 10 -29 1Z"
      fill={active ? '#f7bd84' : '#e3aa96'} stroke={active ? '#9c542c' : '#99665d'} strokeWidth={active ? 3 : 2}/>
    <path d="M-21 2 q5 -10 9 0 t9 1 t10 1 t11 1" fill="none" stroke="#aa6650" strokeWidth="2.5" strokeLinecap="round"/>
  </g>;
}

function MaterialFlow({ start, bend, end, color, progress, marker, particle }) {
  const [x, y] = start.map((value, index) =>
    (1-progress)**2*value + 2*(1-progress)*progress*bend[index] + progress**2*end[index]);
  return <g>
    <path d={`M${start.join(' ')} Q${bend.join(' ')} ${end.join(' ')}`} fill="none" stroke={color} strokeWidth="1.8"
      strokeDasharray="4 5" markerEnd={`url(#${marker})`}/>
    {progress > 0 && progress < 1 && <g transform={`translate(${x} ${y})`}>
      <circle r="7" fill="#fffdf1" stroke={color} strokeWidth="2"/>
      {particle === 'pair' ? <><circle cx="-2.3" r="2.2" fill={color}/><circle cx="2.3" r="2.2" fill={color}/></> :
        <circle r="2.5" fill={color}/>}
    </g>}
  </g>;
}

const sectionProgress = (time, start, end) => Math.max(0, Math.min(1, (time-start)/(end-start)));

export default function CellLife() {
  const timeline = useTimeline(8500);
  const marker = useId();
  const gradient = useId();
  const { progress } = timeline;
  const energy = progress >= .28;
  const building = progress >= .48;
  const protein = progress >= .71;
  const stage = protein ? 'Protein forms' : building ? 'Instructions travel' : energy ? 'Energy and waste' : 'Materials enter';
  const note = protein ? 'A ribosome uses the copied instruction to join amino acids into a protein. The cell uses energy to do this work.' :
    building ? 'A copy of an instruction travels from the DNA in the nucleus to a ribosome in the cytoplasm.' :
    energy ? 'Mitochondria help the cell release usable energy from nutrients using oxygen. Carbon dioxide leaves through the membrane.' :
    'The membrane controls what moves in and out. Oxygen and nutrients enter the cell.';
  return <Scene source="Section 2.5 · pp. 23–24" title="What keeps a cell alive?"
    prompt="Play the animation to see how the cell takes in materials, gets usable energy, and makes a protein."
    note={note}>
    <svg className="living-art" viewBox="0 0 580 276" role="img" aria-label={`Animal cell model. ${note}`}>
      <defs>
        <radialGradient id={gradient} cx=".38" cy=".32" r=".68"><stop stopColor="#edf3e3"/><stop offset="1" stopColor="#c5ded0"/></radialGradient>
        <marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="context-stroke"/></marker>
      </defs>
      <path d="M284 34 C363 29 429 61 445 116 C462 175 416 218 346 232 C277 245 170 225 147 173 C121 115 152 66 218 44 Q245 36 284 34Z"
        fill={`url(#${gradient})`} stroke="#578679" strokeWidth="4"/>
      <g fill="#91b5a2" opacity=".55">
        {[[177,121],[195,161],[218,60],[208,186],[238,205],[332,215],[375,192],[401,156],[393,91],[324,65],[271,59]].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.5"/>)}
      </g>
      <ellipse cx="262" cy="109" rx="44" ry="36" fill="#c7a9c0" stroke="#967c92" strokeWidth="2.5"/>
      <path d="M239 109 Q249 91 255 104 T272 104 T280 111 Q275 126 265 118 T246 125"
        fill="none" stroke="#895a84" strokeWidth="3.5" strokeLinecap="round"/>
      <Mitochondrion x={323} y={176} angle={-20} active={energy}/>
      <g fill="#ad87ad" stroke="#805782" strokeWidth="1.4"><ellipse cx="361" cy="86" rx="9.5" ry="5.2"/><ellipse cx="361" cy="82" rx="6.8" ry="4.6"/></g>
      <g stroke="#527267" strokeWidth="1.5" fill="none">
        <path d="M225 89 L188 73 H155 M361 77 L383 29 H421 M168 204 L145 230 H109 M323 193 L307 245 H267"/>
      </g>
      <text x="149" y="77" textAnchor="end">Nucleus</text>
      <text x="428" y="34">Ribosome</text>
      <text x="26" y="250">Cell membrane</text>
      <text x="258" y="250" textAnchor="end">Mitochondrion</text>
      <MaterialFlow start={[62,136]} bend={[115,198]} end={[298,180]} color="#396c96" marker={marker} particle="pair" progress={sectionProgress(progress,0,.34)}/>
      <MaterialFlow start={[67,158]} bend={[150,218]} end={[288,194]} color="#396c96" marker={marker} progress={sectionProgress(progress,.07,.4)}/>
      <text x="64" y="109" textAnchor="middle">Oxygen and</text><text x="64" y="127" textAnchor="middle">nutrients</text>
      {energy && <>
        <MaterialFlow start={[354,181]} bend={[431,235]} end={[517,177]} color="#a76537" marker={marker} particle="pair" progress={sectionProgress(progress,.35,.69)}/>
        <text x="514" y="155" textAnchor="middle">Carbon dioxide</text>
        <MaterialFlow start={[341,160]} bend={[384,167]} end={[405,127]} color="#98622a" marker={marker} progress={sectionProgress(progress,.29,.48)}/>
        <text x="410" y="128">Usable energy</text>
      </>}
      {building && <MaterialFlow start={[279,102]} bend={[313,61]} end={[352,83]} color="#895a84" marker={marker} progress={sectionProgress(progress,.48,.69)}/>}
      {protein && <g className="living-cell-product">
        <path d="M371 91 q15 -4 17 9 t16 0" fill="none" stroke="#945d91" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="371" cy="91" r="2.5" fill="#945d91"/><circle cx="404" cy="100" r="2.5" fill="#945d91"/>
        <text x="416" y="101">Protein</text>
      </g>}
    </svg>
    <Playback timeline={timeline} label="Animation" valueText={stage} playLabel="Play cell animation"/>
    {progress === 1 && <p className="living-note">The cell is the smallest unit that carries out life processes. A bacterium does the jobs it needs in one cell. In a person, specialised cells work together.</p>}
  </Scene>;
}
