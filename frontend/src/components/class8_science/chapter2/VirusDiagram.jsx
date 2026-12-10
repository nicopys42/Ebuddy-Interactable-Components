import React from 'react';
import { Scene } from './LabControls.jsx';

export default function VirusDiagram() {
  return <Scene source="Ever heard of … · p. 17" title="Is a virus made of cells?"
    prompt="Look inside this simplified virus. Its genetic material is enclosed in a protein coat."
    note="Viruses are acellular. They can make copies of themselves only inside a living host cell. Different viruses can infect plants, animals or bacteria.">
    <svg className="living-art" viewBox="0 0 580 245" role="img" aria-label="Enlarged schematic of a virus with part of its protein coat cut away to reveal genetic material">
      <g strokeLinejoin="round" stroke="#577685" strokeWidth="2">
        <path d="M159 38 L222 26 L275 64 L290 126 L263 188 L199 211 L140 190 L108 140 L113 80Z" fill="#a8c9c7"/>
        <path d="M159 38 L176 73 L113 80Z M113 80 L158 112 L108 140Z M108 140 L166 160 L140 190Z" fill="#c5dbd4"/>
        <path d="M159 38 L222 26 L176 73Z M108 140 L158 112 L166 160Z M140 190 L166 160 L199 211Z" fill="#91b6ba"/>
        <path d="M176 73 L222 26 L275 64 L290 126 L263 188 L199 211 L166 160 L158 112Z" fill="#f4eddf" strokeWidth="5"/>
        <path d="M185 86 Q198 61 216 77 T250 84 Q266 94 248 102 C237 107 210 91 198 106 S226 124 243 119 S268 130 254 142 S209 133 201 146 S218 160 232 161 Q244 174 218 181"
          fill="none" stroke="#ab725b" strokeWidth="4" strokeLinecap="round"/>
      </g>
      <g stroke="#50695c" strokeWidth="1.6" fill="none"><path d="M144 72 L306 49 H337"/><path d="M244 119 L309 136 H337"/></g>
      <g fill="#496759"><circle cx="144" cy="72" r="3"/><circle cx="244" cy="119" r="3"/></g>
      <text x="345" y="54">Protein coat</text><text x="345" y="141">Genetic material</text>
      <text x="345" y="162" className="living-small">(DNA or RNA)</text>
    </svg>
  </Scene>;
}
