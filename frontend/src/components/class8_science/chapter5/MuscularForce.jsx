import React, { useId } from 'react';
import { Scene } from '../chapter2/LabControls.jsx';
import { useObservation } from '../ScienceDiscoveries.jsx';

const TAU=Math.PI*2;
const cycle=value=>((value%1)+1)%1;
const mix=(a,b,t)=>a+(b-a)*t;

function Muscle({ from,to,width=6,active }) {
  const length=Math.hypot(to.x-from.x,to.y-from.y),angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI;
  const belly=width*(.86+.27*active), end=length-2;
  return <g transform={`translate(${from.x} ${from.y}) rotate(${angle})`} data-muscle="true">
    <path d={`M-2 0 Q${length*.5} ${-width*1.65} ${length+2} 0 Q${length*.5} ${width*1.65} -2 0Z`}
      fill="#f4dfc8" opacity=".72"/>
    <path d={`M1 0 C${length*.24} ${-belly} ${length*.7} ${-belly} ${end} 0 C${length*.7} ${belly} ${length*.24} ${belly} 1 0Z`}
      fill="#bc7766" opacity={.62+.3*active}/>
    {[-1,1].map(sign=><path key={sign} d={`M3 0 Q${length*.5} ${sign*belly*.7} ${end-2} 0`} stroke="#f3c9ac" strokeWidth=".8" fill="none" opacity=".8"/>)}
    <path d={`M-3 0 H2 M${end} 0 h5`} stroke="#eee2cc" strokeWidth="1.4"/>
  </g>;
}

// The hoof travels backwards with the ground during stance, then lifts and returns.
function hoofAt(hipX,u,ground) {
  const stance=.34,stride=82/stance;
  if(u<stance) return {x:hipX+38-stride*u,y:ground,swing:0};
  const s=(u-stance)/(1-stance),r=1-s;
  const tangent=stride*(1-stance)/3;
  return {x:hipX-44*r*r*r+3*(-44-tangent)*r*r*s+3*(38+tangent)*r*s*s+38*s*s*s,
    y:ground-3*59*r*r*s-3*47*r*s*s,swing:Math.sin(Math.PI*s)};
}

function jointBetween(a,b,l1,l2,bend) {
  const dx=b.x-a.x,dy=b.y-a.y,raw=Math.hypot(dx,dy);
  const d=Math.max(.1,Math.min(raw,l1+l2-.01)),along=(l1*l1-l2*l2+d*d)/(2*d);
  const height=Math.sqrt(Math.max(0,l1*l1-along*along));
  return {x:a.x+dx/raw*along-bend*dy/raw*height,y:a.y+dy/raw*along+bend*dx/raw*height};
}

function DeerLeg({ front,u,bob,far=false }) {
  const hip={x:front?340:221,y:front?105:105};
  const foot=hoofAt(hip.x,u,201-bob);
  const elbow={x:hip.x+(front?-8:24)+(foot.x-hip.x)*.12,y:front?133:135};
  const knee=jointBetween(elbow,foot,front?45:47,front?47:54,front?-1:1);
  const d=`M${hip.x} ${hip.y} Q${elbow.x} ${hip.y+8} ${elbow.x} ${elbow.y} L${knee.x} ${knee.y} L${foot.x} ${foot.y-4}`;
  return <g opacity={far?.63:1}>
    <path d={d} stroke={far?'#86735e':'#80684e'} strokeWidth={front?8:10} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={d} stroke={far?'#a18c72':'#b49a79'} strokeWidth={front?5.5:7.5} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    <path d={`M${hip.x} ${hip.y} Q${elbow.x} ${hip.y+8} ${elbow.x} ${elbow.y}`} stroke={far?'#a18c72':'#b49a79'} strokeWidth={front?13:19} fill="none" strokeLinecap="round"/>
    <g transform={`translate(${foot.x} ${foot.y-2}) rotate(${-26*foot.swing})`}>
      <path d="M-4 -6 L3 -7 9 -1 8 2 H-4Z" fill="#4e4c40"/>
      <path d="M3 -5 L4 1" stroke="#9b9581" strokeWidth=".8"/>
    </g>
    {!far&&<Muscle from={hip} to={elbow} width={front?4.7:7} active={u<.34?.9:.25+.35*foot.swing}/>}
  </g>;
}

function Deer({ p }) {
  const id=useId(),u=cycle(p*9),phase=u*TAU;
  const bob=-5-7*Math.cos(TAU*(u-.415));
  const stride=82/.34,scroll=p*9*stride,period=stride/2;
  const nod=2.2*Math.sin(phase-.4);
  return <svg className="force-art muscular-art deer-motion" viewBox="0 0 560 228" role="img"
    aria-label="A deer galloping in side view. Its hooves plant on the ground during the push-off, the legs gather and extend, and the body rises during the airborne part of the stride. The leg muscles are highlighted.">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".2" y2="1"><stop stopColor="#bcaa8c"/><stop offset=".55" stopColor="#a88b68"/><stop offset="1" stopColor="#80684f"/></linearGradient>
    </defs>
    <text x="23" y="26" className="force-strong">Deer · running</text>
    <g transform="translate(0 12)">
    <path d="M0 184 Q98 170 181 184 T363 181 T560 185 V228 H0Z" fill="#e7ebdc"/>
    <path d="M0 202 H560 V228 H0Z" fill="#d0dcc0"/>
    {Array.from({length:8},(_,i)=><g key={i} transform={`translate(${-period+i*period-scroll%period} 209)`}>
      <path d="M0 0 h25 M40 7 l3 -4 3 4" stroke="#a6ba94" strokeWidth="1.2" fill="none"/>
    </g>)}
    <ellipse cx="278" cy="204" rx={117+bob*.7} ry={5+bob*.12} fill="#73876c" opacity={.12+bob*.003}/>
    <g transform={`translate(0 ${bob})`}>
      <DeerLeg front={false} u={cycle(u+.08)} bob={bob} far/>
      <DeerLeg front u={cycle(u+.51)} bob={bob} far/>
      <path d="M208 83 Q189 64 183 69 Q179 80 202 97Z" fill="#d6c6a9" stroke="#a28b6a" strokeWidth="1.2"/>
      <path d="M201 90 C197 72 218 64 245 69 C272 73 296 67 321 74 Q339 73 348 89 Q352 108 335 126 C313 140 273 135 250 130 Q222 139 207 122 Q199 109 201 90Z"
        fill={`url(#${id})`} stroke="#92795a" strokeWidth="1.3"/>
      <path d="M223 125 Q276 143 324 125 Q281 132 242 121Z" fill="#ded0b6" opacity=".9"/>
      <path d="M211 80 Q237 69 256 77" stroke="#d2bea0" strokeWidth="2" fill="none" opacity=".65"/>
      <g transform={`rotate(${nod} 333 99)`}>
        <path d="M319 91 Q339 70 351 44 L368 43 Q374 63 361 83 L346 120 Q336 131 326 122Z" fill={`url(#${id})`} stroke="#92795a" strokeWidth="1.3"/>
        <path d="M351 44 Q354 27 373 32 Q386 36 395 43 L414 51 Q421 52 419 59 L414 65 Q401 67 383 59 L365 58 L354 52Z" fill="#baa17f" stroke="#92795a" strokeWidth="1.2"/>
        <path d="M356 34 Q339 15 344 10 Q361 15 365 33 M377 34 Q387 13 394 17 Q396 27 381 40" fill="#b29b79" stroke="#92795a" strokeWidth="1.1"/>
        <path d="M357 30 L348 17 M382 32 L389 23" stroke="#dfceb1" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M371 32 L367 16 371 3 M367 16 L358 8 M369 10 L380 8" fill="none" stroke="#7b6c54" strokeWidth="2" strokeLinecap="round"/>
        <ellipse cx="387" cy="43" rx="2.3" ry="1.8" fill="#373d35"/><circle cx="388" cy="42.4" r=".6" fill="#f7efdb"/>
        <path d="M413 52 l7 2 -3 6 -6 -2Z" fill="#4e4a3d"/>
        <path d="M394 60 Q402 63 413 60" stroke="#806d54" fill="none" strokeWidth=".9"/>
        <path d="M356 68 Q359 80 350 99" stroke="#d1bb97" fill="none" strokeWidth="4" opacity=".6"/>
      </g>
      <DeerLeg front={false} u={u} bob={bob}/><DeerLeg front u={cycle(u+.43)} bob={bob}/>
    </g>
    </g>
    <text x="25" y="117" className="force-small">Leg muscles</text>
    <path d={`M110 113 L215 ${131+bob}`} stroke="#bd8c74" strokeWidth="1" fill="none"/>
  </svg>;
}

function Dolphin({ p }) {
  const id=useId(),phase=p*4*TAU;
  const shift=x=>18*Math.max(0,(380-x)/235)**2*Math.sin(phase-(380-x)/250);
  const tail=115+shift(145),mid=108+shift(218),back=105+shift(280);
  const spread=11+6*Math.cos(phase-.94);
  const tailStroke=Math.sin(phase-.94);
  return <svg className="force-art muscular-art dolphin-motion" viewBox="0 0 560 210" role="img"
    aria-label="A dolphin swimming with a connected body wave and an up-and-down tail stroke. Its tail flukes provide propulsion; the flippers steer. Highlighted trunk muscles work alternately.">
    <defs><linearGradient id={id} x1="0" y1="0" x2=".1" y2="1"><stop stopColor="#557d91"/><stop offset=".6" stopColor="#87aab7"/><stop offset="1" stopColor="#c4d8d9"/></linearGradient></defs>
    <path d="M0 0 H560 V210 H0Z" fill="#eef5f0"/>
    <text x="23" y="26" className="force-strong">Dolphin · swimming</text>
    {Array.from({length:7},(_,i)=>{
      const x=i*93-45,y=49+(i%3)*49;
      return <path key={i} d={`M${x} ${y} q20 -3 38 0`} stroke="#d0e4e1" strokeWidth="1" fill="none"/>
    })}
    <path d="M0 190 Q40 186 80 190 T160 190 T240 190 T320 190 T400 190 T480 190 T560 190 V210 H0Z" fill="#dbeceb"/>
    <g transform={`translate(${4*Math.sin(phase)} ${2*Math.sin(phase+.3)})`}>
      <path d={`M150 ${tail-5} Q133 ${tail-spread} 111 ${tail-spread-6} Q102 ${tail-spread-8} 96 ${tail-spread-4}
        Q105 ${tail-4} 119 ${tail+1} Q102 ${tail+8} 92 ${tail+spread} Q116 ${tail+spread+3} 138 ${tail+5} L152 ${tail+4}Z`}
        fill="#628996" stroke="#507786" strokeWidth="1.1"/>
      <path d={`M146 ${tail} Q129 ${tail+1} 112 ${tail+spread*.55}`} stroke="#a1c0c5" strokeWidth="1" fill="none"/>
      <path d={`M145 ${tail-5} C182 ${tail-9} 203 ${mid-29} 262 ${back-27}
        C307 ${back-35} 347 69 373 81 Q392 87 400 99 L434 104 Q445 108 436 113 L404 115
        Q391 134 349 139 C296 148 242 ${mid+27} 202 ${mid+14} Q174 ${tail+8} 145 ${tail+5}Z`}
        fill={`url(#${id})`} stroke="#587f8e" strokeWidth="1.5"/>
      <path d={`M254 ${back-25} Q277 ${back-42} 266 ${back-62} Q290 ${back-57} 301 ${back-24}Z`}
        fill="#638997" stroke="#587f8e" strokeWidth="1.2"/>
      <path d={`M157 ${tail+3} Q225 ${mid+23} 287 136 Q355 149 397 121 Q354 136 285 131 Q220 ${mid+16} 157 ${tail+3}Z`}
        fill="#d6e3de" opacity=".85"/>
      <g transform={`rotate(${4*Math.sin(phase-.5)} 314 125)`}>
        <path d="M314 121 Q307 142 277 161 Q285 139 293 127Z" fill="#577d8d" stroke="#527989" strokeWidth="1.1"/>
        <path d="M309 126 Q299 144 281 156" stroke="#87a8b4" fill="none" strokeWidth="1"/>
      </g>
      <ellipse cx="389" cy="101" rx="2.4" ry="2" fill="#2f515e"/><circle cx="389.5" cy="100.5" r=".6" fill="#f7f5e5"/>
      <path d="M400 112 Q417 114 437 110" stroke="#557d8a" fill="none" strokeWidth="1"/>
      <path d="M352 80 q5 -3 10 -1" stroke="#436b7c" fill="none" strokeWidth="2"/>
      <Muscle from={{x:210,y:111+shift(210)*.5}} to={{x:276,y:100+shift(276)*.5}} width={5.5} active={(1-tailStroke)/2}/>
      <Muscle from={{x:210,y:124+shift(210)*.5}} to={{x:276,y:126+shift(276)*.5}} width={5.5} active={(1+tailStroke)/2}/>
    </g>
    <text x="25" y="180" className="force-small">Body &amp; tail muscles</text>
    <path d={`M155 176 L233 ${132+shift(233)*.5}`} stroke="#bd8c74" strokeWidth="1" fill="none"/>
  </svg>;
}

function Wing({ s,fold,far=false }) {
  const root={x:301,y:99},wrist={x:240+28*fold,y:102-75*s};
  const tip={x:183+45*fold,y:105-95*s},elbow={x:282+10*fold,y:100-40*s};
  const dark=far?'#95adb5':'#718d9b',light=far?'#b0c2c6':'#97b0b9';
  const fan=11.5*(1-fold*.35),trailing={x:tip.x+70,y:tip.y+s*7*fan};
  return <g transform={far?'translate(42 14) scale(.86)':undefined}>
    <path d={`M${root.x+5} ${root.y-7} Q${elbow.x+12} ${elbow.y-13*s} ${wrist.x} ${wrist.y-10*s}
      Q${tip.x+12} ${tip.y-4*s} ${tip.x} ${tip.y} Q${tip.x+30} ${tip.y+s*3*fan} ${trailing.x} ${trailing.y}
      Q${elbow.x+8} ${elbow.y+35*s} ${root.x-7} ${root.y+12}Z`} fill={light} stroke={dark} strokeWidth="1"/>
    {Array.from({length:8},(_,i)=>{
      const bx=wrist.x+i*5.3,by=wrist.y+(root.y-wrist.y)*i/13;
      const tx=tip.x+i*10,ty=tip.y+s*i*fan;
      const curve=`M${bx} ${by} Q${(bx+tx)/2-4} ${(by+ty)/2-3*s} ${tx} ${ty}`;
      return <g key={i}>
        <path d={curve} stroke={dark} strokeWidth={12.5-i*.35} strokeLinecap="round" fill="none"/>
        <path d={curve} stroke={light} strokeWidth={10-i*.35} strokeLinecap="round" fill="none"/>
      </g>;
    })}
    <path d={`M${root.x+5} ${root.y-7} Q${elbow.x+12} ${elbow.y-13*s} ${wrist.x} ${wrist.y-10*s}
      Q${wrist.x-12} ${wrist.y+7*s} ${wrist.x+6} ${wrist.y+15*s} Q${elbow.x+8} ${elbow.y+18*s} ${root.x-7} ${root.y+12}Z`}
      fill={light} stroke={dark} strokeWidth="1.2"/>
    <path d={`M${root.x-1} ${root.y} Q${elbow.x+4} ${elbow.y+5*s} ${wrist.x+8} ${wrist.y+2*s}`} fill="none" stroke={far?'#c5d4d2':'#b8cecc'} strokeWidth="2"/>
  </g>;
}

function Bird({ p }) {
  const id=useId(),u=cycle(p*8);
  const phase=u<.43?Math.PI*u/.43:Math.PI+Math.PI*(u-.43)/.57;
  const s=Math.cos(phase),fold=phase>Math.PI?.7*Math.sin(phase-Math.PI):0;
  const bob=3*Math.sin(phase-.5),active=Math.max(0,Math.sin(phase));
  return <svg className="force-art muscular-art bird-motion" viewBox="0 0 560 228" role="img"
    aria-label="A flying bird with feathered, jointed wings. The wings spread for the downstroke and fold on recovery. Highlighted chest muscles drive the wing movements.">
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9fb9bd"/><stop offset=".6" stopColor="#b8ccca"/><stop offset="1" stopColor="#e5e9dc"/></linearGradient></defs>
    <text x="23" y="26" className="force-strong">Bird · flying</text>
    {Array.from({length:4},(_,i)=>{
      const x=i*240-150-(p*8*240)%240;
      return <path key={i} d={`M${x} 173 q15 -14 27 -5 q12 -23 29 -7 q17 -4 29 12Z`} fill="#e4ebdf"/>
    })}
    <g transform={`translate(${3*Math.sin(phase*.5)**2} ${bob})`}>
      <Wing s={s} fold={fold} far/>
      {Array.from({length:5},(_,i)=><path key={i} d={`M249 ${104+i*3} Q221 ${96+i*5} ${190+i*2} ${106+i*6} Q222 ${118+i*2} 251 121Z`}
        fill={i%2?'#8da6ad':'#a7bfc0'} stroke="#7f9ba6" strokeWidth=".7"/>)}
      <path d="M235 103 C255 82 289 80 317 91 Q339 92 353 69 Q363 51 380 62 Q391 68 391 79 L409 85 L391 92 Q383 102 368 97 L352 102 C329 128 283 139 252 123 Q239 117 235 103Z"
        fill={`url(#${id})`} stroke="#7897a2" strokeWidth="1.3"/>
      <path d="M389 80 L411 85 L391 89Z" fill="#c4a473" stroke="#a58d63" strokeWidth=".8"/>
      <circle cx="380" cy="75" r="2.2" fill="#345563"/><circle cx="380.6" cy="74.4" r=".5" fill="#fff9e9"/>
      <path d="M365 66 Q372 61 383 66" stroke="#cbdad4" strokeWidth="2" fill="none"/>
      <path d="M279 133 l12 4 17 -3 M292 134 l11 7 15 -1" stroke="#a38b67" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      <Wing s={s} fold={fold}/>
      <Muscle from={{x:321,y:124}} to={{x:303,y:101}} width={8} active={active}/>
    </g>
    <text x="25" y="204" className="force-small">Chest muscles</text>
    <path d={`M128 200 L303 ${131+bob}`} stroke="#bd8c74" strokeWidth="1" fill="none"/>
  </svg>;
}

const animals = [
  { name: 'Deer', Drawing: Deer, cycles: 9, finding: 'Leg muscles extend the limbs as the hooves push against the ground.' },
  { name: 'Dolphin', Drawing: Dolphin, cycles: 4, finding: 'Muscles in the trunk move the tail flukes up and down.' },
  { name: 'Bird', Drawing: Bird, cycles: 8, finding: 'Chest muscles power the wing strokes.' },
];

// One illustrated cycle per animal. CSS selects the pose without a per-frame React render.
const PoseStrip = React.memo(function PoseStrip({ Drawing, cycles }) {
  const frames = 16;
  const duration = 6 / cycles;
  return <span className="muscle-poses" aria-hidden="true" style={{ '--stride': duration + 's' }}>
    {Array.from({ length: frames }, (_, i) => <span className="muscle-pose" key={i}
      style={{ animationDelay: (i ? (i / frames - 1) * duration : 0) + 's' }}>
      <Drawing p={i / frames / cycles}/>
    </span>)}
  </span>;
});

export default function MuscularForce() {
  const [playing, setPlaying] = React.useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [picked, setPicked] = React.useState('');
  const [inspected, setInspected] = React.useState([]);
  useObservation('muscles', inspected.length === 3, 'Tap each animal to catch its muscles at work.',
    'Leg, trunk and chest muscles power three different ways of moving.');
  function inspect(name) {
    setPicked(picked === name ? '' : name);
    setInspected(previous => previous.includes(name) ? previous : [...previous, name]);
  }
  return <Scene source="Section 5.4.1 · pp. 66–67" title="Muscular force makes animals move">
    <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause animal animations' : 'Play animal animations'}>{playing ? 'Pause' : 'Play'}</button>
    <div className="muscular-animals">{animals.map(({ name, Drawing, cycles, finding }) =>
      <button type="button" key={name} className="muscle-study" onClick={() => inspect(name)}
        aria-label={'Inspect ' + name.toLowerCase() + ' muscles'} aria-pressed={picked === name}
        style={{ '--pose-play': playing && picked !== name ? 'running' : 'paused' }}>
        <PoseStrip Drawing={Drawing} cycles={cycles}/>
        {picked === name && <span className="muscle-finding">{finding}</span>}
      </button>)}</div>
  </Scene>;
}
