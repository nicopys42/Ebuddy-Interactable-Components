import React, { useState } from 'react';
import { Choices, Scene } from '../chapter2/LabControls.jsx';

const tau = 2 * Math.PI;
const observationAngles = { Sunrise:0, 'Afternoon (3 p.m.)':3*Math.PI/4, Sunset:Math.PI };
const names = ['Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent', 'New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous'];

function phaseName(t) {
  for (const [point, name] of [[0,names[0]], [.25,names[2]], [.5,names[4]], [.75,names[6]], [1,names[0]]]) {
    if (Math.abs(t - point) < .0001) return name;
  }
  if (t < .5) return t < .25 ? names[1] : names[3];
  return t < .75 ? names[5] : names[7];
}

export function MoonDisc({ x, y, r, t, skyView=false }) {
  const lit = (1 + Math.cos(t * tau)) / 2;
  const side = t < .5 ? -1 : 1;
  // Draw the projected terminator between the poles of the disc.
  const edge = Array.from({length:49}, (_, i) => {
    const angle = Math.PI * i / 48;
    return [side * (1 - 2 * lit) * r * Math.sin(angle), r * Math.cos(angle)];
  });
  const shape = 'M0 '+(-r)+' A'+r+' '+r+' 0 0 '+(side>0?1:0)+' 0 '+r+' L'+edge.map(p=>p.join(' ')).join(' L')+'Z';
  return <g transform={`translate(${x} ${y})`}>
    {!skyView && <circle r={r} fill="#232e43"/>}
    {lit > .00001 && <path d={shape} fill="#fff0c3"/>}
    {!skyView && <circle r={r} fill="none" stroke="#9faeb8" strokeWidth=".9"/>}</g>;
}

function MonthSlider({ t, change }) {
  return <label className="sky-slider">Days since full Moon
    <input type="range" min="0" max="200" value={Math.round(t*200)}
      aria-valuetext={`${(t*29.5).toFixed(1)} days, ${phaseName(t)}`} onChange={e=>change(Number(e.target.value)/200)}/>
    <output>{(t*29.5).toFixed(1)} days</output></label>;
}

export function MoonOrbit() {
  const [t,setT] = useState(0);
  const cx=164, cy=132, radius=78;
  const x=cx-radius*Math.cos(t*tau), y=cy+radius*Math.sin(t*tau);
  function locate(event) {
    const svg=event.currentTarget.ownerSVGElement;
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    if (Math.hypot(p.x-cx,p.y-cy)<20) return;
    const fraction = (Math.atan2(p.y-cy,cx-p.x)/tau+1)%1;
    setT(Math.round(fraction*200)/200);
  }
  return <Scene source="Activities 11.1–11.2 · pp. 171–176" title="What does the Moon look like from Earth?"
    prompt="Drag the Moon around Earth or slide through one full Moon to the next."
    note="Sunlight always lights half the Moon. As the Moon orbits Earth, we see a changing fraction of that sunlit half.">
    <svg className="sky-art" viewBox="0 0 560 255" role="img" aria-label={`Moon orbit and view from Earth: ${phaseName(t)}`}>
      <text x="157" y="25" textAnchor="middle">Orbit from above</text>
      {[86,124,162].map(h=><path key={h} d={`M306 ${h} h-47 m7 -4 l-7 4 7 4`} className="sky-ray"/>)}
      <text x="278" y="65" textAnchor="middle" className="sky-small">Sunlight</text>
      <circle cx={cx} cy={cy} r={radius} className="sky-orbit"/>
      <path d={`M${cx} ${cy} L${x} ${y}`} className="sky-sight"/>
      <circle cx={cx} cy={cy} r="20" fill="#5da4b7"/><path d="M153 117 l10 -3 8 5 -2 6 -9 1 -2 8 -7 -3Z" fill="#98c8a5"/>
      <text x={cx} y="169" textAnchor="middle" className="sky-small">Earth</text>
      <g transform={`translate(${x} ${y})`}><circle r="12" fill="#344258" stroke="#a1aebc"/><path d="M0 -12 A12 12 0 0 1 0 12Z" fill="#fff0c3"/></g>
      <circle cx={cx} cy={cy} r={radius} className="sky-grab" fill="none" stroke="transparent" strokeWidth="40"
        onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);locate(e)}}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) locate(e)}}/>
      <path d="M322 30 V224" stroke="#4d6072"/>
      <text x="440" y="25" textAnchor="middle">Seen from Earth</text>
      <MoonDisc x={440} y={124} r={56} t={t}/>
      <text x="440" y="211" textAnchor="middle">{phaseName(t)}</text>
      <text x="440" y="232" textAnchor="middle" className="sky-small">{t>0 && t<.5 ? 'Krishna Paksha · waning' : t>.5 && t<1 ? 'Shukla Paksha · waxing' : ''}</text>
    </svg><MonthSlider t={t} change={setT}/>
  </Scene>;
}

export function MoonSky() {
  const [t,setT]=useState(.25);
  const [time,setTime]=useState('Sunrise');
  // In this equinox sky model, both bodies follow the same east-to-west arc.
  const sunAngle=observationAngles[time];
  const moonAngle=sunAngle + Math.PI - tau*t;
  const skyX=angle=>280-225*Math.cos(angle);
  const skyY=angle=>179-133*Math.sin(angle);
  const newMoon=t===.5;
  const visible=Math.sin(moonAngle)>=-.0001 && !newMoon;
  const daytime=time==='Afternoon (3 p.m.)';
  const tilt=Math.atan2(-133*Math.cos(moonAngle),225*Math.sin(moonAngle))*180/Math.PI;
  return <Scene source="Activity 11.1 · pp. 171–173" title="Where would you look for the Moon?"
    prompt="Keep the phase fixed and change the time of day. Can you find both the Moon and the Sun above the horizon?"
    note={newMoon?'At new Moon its sunlit face points away from Earth.':visible
      ? (daytime?'The Moon can be visible in daylight when it is above the horizon and enough of its sunlit side faces us.':'Use the Sun and the horizon as landmarks. This simplified sky shows the order of positions.')
      : 'At this observation time the Moon is below the horizon in the model.'}>
    <Choices label="Observation time" items={Object.keys(observationAngles)} value={time} onChange={setTime}/>
    <svg className={`sky-art ${daytime?'sky-afternoon':'sky-dawn'}`} viewBox="0 0 560 231" role="img" aria-label={time+', '+phaseName(t)+(visible?', Moon above or at the horizon':', Moon out of view')}>
      <path d="M55 179 A225 133 0 0 1 505 179" className="sky-orbit"/>
      <circle cx={skyX(sunAngle)} cy={skyY(sunAngle)} r="21" fill="#ffc471"/>
      {visible && <g transform={`translate(${skyX(moonAngle)} ${skyY(moonAngle)}) rotate(${tilt})`}>
        <MoonDisc x={0} y={0} r={15} t={t} skyView/>
      </g>}
      <path d="M0 182 Q55 174 110 182 T235 182 T382 182 T560 181 V231 H0Z" fill="#315457"/>
      <text x="55" y="213" textAnchor="middle">East</text><text x="505" y="213" textAnchor="middle">West</text>
      <text x="280" y="22" textAnchor="middle">{phaseName(t)}</text>
    </svg><MonthSlider t={t} change={setT}/>
  </Scene>;
}
