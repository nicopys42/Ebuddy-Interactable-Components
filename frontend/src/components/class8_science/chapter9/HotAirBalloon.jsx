import React, { useEffect, useId, useRef, useState } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { playFeedback, useDiscovery } from './Discovery.jsx';
import { clamp, specks, Tap } from './SolutionTools.jsx';
import { advanceAir, BalloonParticles, createAir } from './BalloonAir.jsx';

const initial = { temperature: 20, height: 0, speed: 0, elapsed: 0, air:createAir() };
const envelope = 'M0 -101 C-63 -101 -101 -65 -96 -15 C-92 26 -47 57 -18 80 H18 C47 57 92 26 96 -15 C101 -65 63 -101 0 -101Z';
const volume = 2200;
const equipmentMass = 350;
const ambientTemperature = 293.15;

// A fixed-volume envelope open at the neck. Pressure follows the surrounding air.
// Heating drives air out, so the air mass falls. Lift includes the basket and envelope.
// The thermal response is accelerated for the classroom illustration.
function advance(state, power, dt) {
  const temperature = state.temperature + (20 + 35 * power - state.temperature) * (1 - Math.exp(-dt / 2));
  const outsideDensity = 1.2 * Math.exp(-state.height / 8500);
  const insideDensity = outsideDensity * ambientTemperature / (temperature + 273.15);
  const mass = equipmentMass + insideDensity * volume;
  const drag = 120 * state.speed * Math.abs(state.speed);
  const force = ((outsideDensity - insideDensity) * volume - equipmentMass) * 9.81 - drag;
  const speed = state.speed + force / mass * dt;
  const height = Math.max(0, state.height + speed * dt);
  const elapsed = state.elapsed + dt;
  const air = advanceAir(state.air,temperature,elapsed,dt);
  return { temperature, height, speed: height === 0 && speed < 0 ? 0 : speed, elapsed, air };
}

function SkyLandmarks({ camera, elapsed, reducedMotion }) {
  // Every landmark has a fixed world height. The camera moves down through them
  // while climbing, and back up through the same landmarks while descending.
  const first = Math.max(0, Math.floor(camera / 165) - 2);
  return <g pointerEvents="none" aria-hidden="true">
    {Array.from({length:8},(_,i) => {
      const index = first + i;
      const y = 430 - (85 + index * 55) * 3 + camera;
      const x = 45 + (index * 103) % 210;
      const scale = .65 + index % 3 * .15;
      return <g key={index} className="balloon-cloud" data-cloud={index}
        transform={'translate('+x+' '+y+') scale('+scale+')'}>
        <path d="M-49 9 Q-56 -7 -37 -13 Q-33 -33 -13 -28 Q-1 -48 18 -29 Q41 -30 44 -10 Q66 -8 59 10 Q8 23 -49 9Z"
          fill="#fbfdf7" stroke="#b9d1d2" strokeWidth="1.2"/>
        <path d="M-37 10 Q-2 20 43 8" fill="none" stroke="#d7e7e5" strokeWidth="4" strokeLinecap="round"/>
      </g>;
    })}
    {Array.from({length:5},(_,i) => {
      const index = first + i;
      const x = ((reducedMotion ? index * 87 : elapsed * (11 + index % 2 * 4) + index * 87) % 370) - 22;
      const y = 430 - (105 + index * 55) * 3 + camera;
      const wing = reducedMotion ? -5 : -4 + 6 * Math.sin(elapsed * 7 + index);
      return <g key={index} transform={'translate('+x+' '+y+')'} stroke="#698b8e" fill="none" strokeWidth="1.7" strokeLinecap="round">
        <path d={'M-12 '+wing+' Q-5 -4 0 2 Q5 -4 12 '+wing}/>
        <path d="M-2 2 H3" strokeWidth="2"/>
      </g>;
    })}
  </g>;
}

function ParticleSample({ x, label, count, warm, running }) {
  return <g transform={'translate(' + x + ' 0)'}>
    <text x="40" y="119" textAnchor="middle" className="solution-small">{label}</text>
    <rect y="132" width="80" height="93" rx="9" fill={warm ? '#f6e2bd' : '#e2eee9'} stroke="#9db4a5"/>
    {specks.slice(0,count).map((p,i) => <g key={i} transform={'translate(' + (9+p.x*61) + ' ' + (142+p.y*73) + ')'}>
      <circle r="2.5" fill={warm ? '#ac7546' : '#648c8b'} className="solution-gas-particle"
        style={{animationDelay: -i*.13+'s',animationDuration:warm?'1.4s':'3s',animationPlayState:running?'running':'paused'}}/>
    </g>)}
  </g>;
}

export default function HotAirBalloon() {
  const [power,setPower] = useState(0);
  const [state,setState] = useState(initial);
  const [running,setRunning] = useState(false);
  const [rose,setRose] = useState(false);
  const [landed,setLanded] = useState(false);
  const current = useRef(initial);
  const reducedMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches).current;
  const clip = useId();
  useEffect(() => {
    if (!running) return;
    let frame, previous;
    function tick(now) {
      const dt = previous === undefined ? 0 : Math.min(.05,(now-previous)/1000);
      previous = now;
      current.current = advance(current.current,power,dt);
      setState(current.current);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },[running,power]);
  useEffect(() => {
    if (state.height > 8) setRose(true);
    if (rose && state.height === 0 && state.temperature < 65) setLanded(true);
  },[state.height,state.temperature,rose]);
  useDiscovery('balloon',landed);
  const ratio = ambientTemperature/(state.temperature+273.15);
  const count = Math.round(36*ratio);
  const camera = Math.max(0,state.height-50)*3;
  const y = 303-Math.min(50,state.height)*3;
  const movingUp = running && state.speed > .1;
  const movingDown = running && state.speed < -.1;
  const cooling = state.temperature > 20 + 35 * power + .5;
  const heating = state.temperature < 20 + 35 * power - .5;
  const status = !running && state.height > 0 ? 'Paused' : movingUp ? 'Rising' : movingDown ? 'Descending'
    : state.height > 0 ? 'Nearly level' : power ? 'Warming on the ground' : 'On the ground';
  const prompt = landed ? 'You brought it back! Heating lowers air density. Cooling increases it.'
    : rose ? power > 0 ? 'Now tap Heat − until the flame is off. Watch the air cool.' : 'The air cools gradually. Watch for the balloon to descend.'
    : power === 0 ? 'Tap Heat + below the balloon to turn up its burner.'
    : power < 2 ? 'A little warmer. Tap Heat + again to lift the balloon and basket.'
    : 'Watch the flame warm the air inside. Will the balloon lift?';
  function changePower(change) {
    setPower(value => clamp(value+change,0,3));
    setRunning(true);
    playFeedback(true);
  }
  function reset() {
    current.current = initial;
    setState(initial);setPower(0);setRunning(false);setRose(false);setLanded(false);
  }
  return <Scene source="Explore Section 9.5.2 · Effect of temperature on density" title="Can you lift a hot-air balloon?" prompt={prompt}>
    <svg className="solution-art balloon-art" viewBox="0 0 560 500" role="group"
      aria-label={'Hot-air balloon. '+status+'. The burner heats the air inside an envelope open at the bottom. Compare equal spaces of air inside and outside. Use Heat plus and Heat minus to control the flame.'}>
      <defs><clipPath id={clip}><path d={envelope}/></clipPath>
        <clipPath id={clip+'landscape'}><rect x="1" y="38" width="332" height="392"/></clipPath>
        <linearGradient id={clip+'sky'} x2="0" y2="1"><stop stopColor="#e4eff1"/><stop offset="1" stopColor="#f7f3e4"/></linearGradient>
      </defs>
      <rect x="1" y="1" width="558" height="428" rx="12" fill={'url(#'+clip+'sky)'}/>
      <g clipPath={'url(#'+clip+'landscape)'}>
      <SkyLandmarks camera={camera} elapsed={state.elapsed} reducedMotion={reducedMotion}/>
      <g transform={'translate(0 '+camera+')'} pointerEvents="none">
        <path d="M0 403 Q45 371 102 398 T222 400 T340 406 V430 H0Z" fill="#bfd0b1"/>
        <path d="M0 424 Q140 417 340 425 V430 H0Z" fill="#90ad87"/>
        <path d="M0 430 H560" stroke="#738c72" strokeWidth="2"/>
        <path d="M38 424 v-40 m0 20 -13 -11 m13 -1 13 -16" stroke="#9a8866" fill="none" strokeWidth="3"/>
        <ellipse cx="34" cy="381" rx="20" ry="26" fill="#779b76"/>
      </g>
      </g>
      <text x="175" y="28" textAnchor="middle" className="solution-label" role="status">{status}</text>
      <g transform={'translate(175 '+y+')'} data-balloon-height={state.height.toFixed(2)}>
        <ellipse cy="128" rx="36" ry="4" fill="#65866d" opacity={.12/(1+state.height/10)}/>
        <path d={envelope} fill="#eacb8f" stroke="#9b775a" strokeWidth="2"/>
        <g clipPath={'url(#'+clip+')'}>
          <path d="M-48 -99 C-103 -14 -53 50 -18 80 H-46 L-117 -32 -74 -107Z" fill="#b96d55"/>
          <path d="M48 -99 C103 -14 53 50 18 80 H46 L117 -32 74 -107Z" fill="#6d9f98"/>
          <path d="M-37 -95 C-61 -34 -27 42 -8 80 H8 C27 42 61 -34 37 -95Z" fill="#fff0cb" fillOpacity=".66"/>
        </g>
        <path d="M-58 -81 Q-82 -39 -69 -13" stroke="#f8e5c5" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <path d="M-18 80 L-22 103 M18 80 L22 103 M-26 102 H26" stroke="#72664e" strokeWidth="2" fill="none"/>
        <path d="M-24 104 H24 L19 125 H-19Z" fill="#b58c55" stroke="#84683e" strokeWidth="1.6"/>
        <path d="M-20 112 H22 M-16 120 H18 M-12 105 V123 M0 105 V124 M12 105 V123" stroke="#d7b680" strokeWidth="1.2"/>
        <path d="M-5 101 H5 V96 H-5Z" fill="#657672"/>
        {power>0 && <path d={'M-6 96 Q-13 '+(88-power*5)+' 0 '+(84-power*7)+' Q12 '+(89-power*4)+' 6 96Z'} fill="#ecad4b" stroke="#c88638" strokeWidth="1"/>}
        {power>0 && <path d="M-3 96 Q-5 86 0 82 Q5 89 3 96Z" fill="#74b6d1"/>}
        <BalloonParticles air={state.air}/>
        {movingUp && <path d="M-121 24 v-42 m-5 7 5 -7 5 7" stroke="#467a69" strokeWidth="3" fill="none"/>}
        {movingDown && <path d="M-121 -18 v42 m-5 -7 5 7 5 -7" stroke="#9b774b" strokeWidth="3" fill="none"/>}
      </g>
      <g>
        <text x="439" y="68" textAnchor="middle" className="solution-label">Compare the air</text>
        <text x="439" y="90" textAnchor="middle" className="solution-small">Same-sized spaces</text>
        <ParticleSample x={347} label="Outside" count={36} running={running}/>
        <ParticleSample x={444} label="Inside" count={count} warm={state.temperature>30} running={running}/>
        <text x="387" y="250" textAnchor="middle" className="solution-small">20 °C</text>
        <text x="484" y="250" textAnchor="middle" className="solution-label">{Math.round(state.temperature)} °C</text>
        <text x="439" y="285" textAnchor="middle" className="solution-label">Inside air density</text>
        <text x="439" y="308" textAnchor="middle" className="solution-small">{Math.round(ratio*100)}% of outside air</text>
        <text x="439" y="339" textAnchor="middle" className="solution-small">{cooling?'Cooling → density increases':heating?'Heating → density decreases':state.temperature<30?'Similar particle spacing':'Warmer air → lower density'}</text>
        <text x="439" y="360" textAnchor="middle" className="solution-small">{cooling?'Cool air enters the neck.':heating?'Expanding air leaves the neck.':'Air can pass through the neck.'}</text>
        <Tap label={running?'Pause balloon flight':'Resume balloon flight'} x={440} y={396} onClick={()=>setRunning(value=>!value)}>
          <rect x="-39" y="-16" width="78" height="32" rx="16" fill="#f5f6e9" stroke="#96ad9a"/>
          <text y="4" textAnchor="middle" className="solution-small">{running?'Pause':'Play'}</text>
        </Tap>
      </g>
      <Tap label="Reduce balloon heat" x={98} y={462} onClick={()=>changePower(-1)}>
        <rect x="-53" y="-23" width="106" height="46" rx="12" fill="#e4ece2" stroke="#759889"/>
        <text y="5" textAnchor="middle" className="solution-label">Heat −</text>
      </Tap>
      <Tap label="Increase balloon heat" x={252} y={462} onClick={()=>changePower(1)}>
        <rect className={!power&&!rose?'solution-burner-cue':''} x="-53" y="-23" width="106" height="46" rx="12" fill="#f3dfb8" stroke="#b58445" strokeWidth="1.6"/>
        <text y="5" textAnchor="middle" className="solution-label">Heat +</text>
      </Tap>
      {[0,1,2].map(i=><circle key={i} cx={162+i*13} cy="460" r="4" fill={i<power?'#c4873c':'#d3d7c4'}/>)}
      <Tap label="Reset balloon flight" x={440} y={462} onClick={reset}>
        <rect x="-43" y="-20" width="86" height="40" rx="20" fill="#f5f6e9" stroke="#96ad9a"/>
        <text y="5" textAnchor="middle" className="solution-small">↻ Reset</text>
      </Tap>
    </svg>
  </Scene>;
}
