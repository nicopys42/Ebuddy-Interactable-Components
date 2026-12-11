import React, { useId, useState } from 'react';
import { Scene } from './LabControls.jsx';

const outline = 'M235 23 C282 23 331 103 331 163 C331 218 289 247 235 247 C181 247 139 218 139 163 C139 103 187 23 235 23Z';
const shellLabel = ['Eggshell', 299, 69, 55, 'Hard protective covering'];
const cutawayLabels = [
  shellLabel,
  ['Albumen (egg white)', 303, 128, 124, 'Provides nourishment'],
  ['Yolk', 253, 158, 193, 'Part of a single egg cell'],
  ['Air sac', 248, 231, 236, 'Air pocket at the broad end'],
];

export default function OstrichEgg() {
  const [open,setOpen]=useState(true);
  const id=useId();
  return <Scene source="Ever heard of … · p. 15" title="Can you see an egg cell without a microscope?"
    prompt={open ? 'Trace the layers from the hard eggshell through the albumen to the golden yolk.' : 'Open the cutaway to see where the cell is.'}
    note={open ? 'Yes. The yolk is part of a single egg cell large enough to see with the naked eye. The eggshell and albumen surround that cell.' :
      'An ostrich egg is about 13–17 cm long. A cell can be large enough to see with your own eyes.'}>
    <svg className="living-art" viewBox="0 0 580 270" role="img" aria-label={open?'Cutaway showing the eggshell, albumen (egg white), yolk, and air sac at the broad end. Two twisted strands in the white help hold the yolk near the centre.':'Whole ostrich egg with a size guide of about 13 to 17 centimetres'}>
      <defs><clipPath id={id}><path d={outline}/></clipPath>
        <radialGradient id={id+'shell'} cx=".36" cy=".28" r=".82"><stop stopColor="#fffcdf"/><stop offset=".68" stopColor="#ebd8aa"/><stop offset="1" stopColor="#c1ab81"/></radialGradient>
        <radialGradient id={id+'white'} cx=".38" cy=".36" r=".76"><stop stopColor="#fffdf2"/><stop offset=".72" stopColor="#f0ecda"/><stop offset="1" stopColor="#cfc9b7"/></radialGradient>
        <radialGradient id={id+'yolk'} cx=".33" cy=".29" r=".8"><stop stopColor="#ffda72"/><stop offset=".6" stopColor="#f4b03d"/><stop offset="1" stopColor="#dc872e"/></radialGradient>
      </defs>
      <ellipse cx="237" cy="246" rx="84" ry="9" fill="#d8d6c3"/>
      <path d="M120 24 H108 V246 H120" stroke="#688171" fill="none" strokeWidth="2"/>
      <text x="93" y="137" textAnchor="end">13–17 cm</text>
      <path d={outline} stroke="#998466" strokeWidth="3" fill={`url(#${id}shell)`}/>
      <g clipPath={`url(#${id})`}>
        {Array.from({length:100},(_,i)=><ellipse key={i} cx={140+(i*67+i*i)%192} cy={23+(i*31)%220} rx={1+i%2} ry="1" fill="#a99b73" opacity=".32"/>)}
      </g>
      {open && <g className="living-egg-inside">
        <path d={outline} transform="translate(235 135) scale(.94 .956) translate(-235 -135)" fill={`url(#${id}white)`} stroke="#967e65" strokeWidth="1.5"/>
        <path d="M235 48 C269 47 309 103 308 155 C308 193 281 217 238 218 C196 219 164 198 163 158 C162 116 192 52 235 48Z" fill="#fbf8ec" fillOpacity=".68" stroke="#d7d0bd" strokeWidth="1.6"/>
        <path d="M179 135 Q183 95 211 69 M284 191 Q274 205 255 209" stroke="white" opacity=".8" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <path d="M177 221 Q201 228 223 221 Q239 215 253 221 Q274 230 295 216 Q272 242 235 242 Q201 242 177 221Z" fill="#e8dac6" stroke="#b8a695" strokeWidth="1.3"/>
        <g fill="none" strokeLinecap="round">
          <path d="M235 30 C246 39 224 42 235 50 S228 60 235 67 S229 77 236 88 M236 187 C247 195 226 197 237 203 S229 212 236 219" stroke="#c5a279" strokeWidth="5"/>
          <path d="M236 30 C225 39 247 42 236 50 S243 60 236 67 S242 77 235 88 M235 187 C224 195 245 197 234 203 S242 212 235 219" stroke="#e7d8bb" strokeWidth="3"/>
        </g>
        <ellipse cx="235" cy="138" rx="53" ry="51" fill={`url(#${id}yolk)`} stroke="#c18a40" strokeWidth="2.3"/>
        <path d="M193 127 Q201 104 221 99" fill="none" stroke="#ffde84" strokeWidth="4" strokeLinecap="round"/>
      </g>}
      {(open ? cutawayLabels : [shellLabel]).map(([name,x,y,ly,detail])=><g key={name}>
          <path d={`M${x} ${y} L345 ${ly} H367`} fill="none" stroke="#5b705e" strokeWidth="1.7"/>
          <circle cx={x} cy={y} r="3" fill="#5b705e"/><text x="375" y={ly+4} fontWeight="650">{name}</text>
          <text x="375" y={ly+24} className="living-small">{detail}</text>
        </g>)}
    </svg>
    <div className="living-zoom"><button type="button" aria-pressed={open} onClick={()=>setOpen(!open)}>{open?'See whole egg':'Open cutaway'}</button></div>
  </Scene>;
}
