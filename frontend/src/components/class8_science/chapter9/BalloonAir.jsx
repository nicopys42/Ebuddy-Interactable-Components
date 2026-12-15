import React from 'react';
import { clamp, specks } from './SolutionTools.jsx';

const neck = side => ({x:side*8,y:80});
const insidePoint = id => {
  const p = specks[id % specks.length];
  const angle = p.x * Math.PI * 2;
  const radius = Math.sqrt(p.y) * .88;
  return {x:Math.cos(angle)*78*radius,y:-20+Math.sin(angle)*70*radius};
};
const outsidePoint = id => ({x:(id%2 ? 1 : -1)*(64+id%5*7),y:65+id%6*6});
const curve = (a,c,b,t) => ({
  x:(1-t)**2*a.x+2*(1-t)*t*c.x+t*t*b.x,
  y:(1-t)**2*a.y+2*(1-t)*t*c.y+t*t*b.y,
});

export function createAir() {
  return {
    lastTransfer:-1,
    particles:Array.from({length:48},(_,id) => {
      const angle = id*2.39996;
      const zone = id<36 ? 'inside' : 'outside';
      return {id,zone,...(zone==='inside'?insidePoint(id):outsidePoint(id)),
        vx:Math.cos(angle),vy:Math.sin(angle),warmth:0,route:null};
    }),
  };
}

function moveParticle(p,temperature,dt) {
  const next = {...p};
  const warm = clamp((temperature-20)/105);
  if (p.route) {
    const route = {...p.route,time:Math.min(1,p.route.time+dt/2.2)};
    const leaving = p.zone==='leaving';
    const split = leaving ? .65 : .35;
    const atNeck = neck(route.side);
    const t = route.time;
    let position;
    if (leaving) {
      position = t<split
        ? curve(route.start,{x:route.start.x*.25,y:35},atNeck,t/split)
        : curve(atNeck,{x:route.side*30,y:105},route.end,(t-split)/(1-split));
    } else {
      position = t<split
        ? curve(route.start,{x:route.side*30,y:105},atNeck,t/split)
        : curve(atNeck,{x:route.end.x*.25,y:35},route.end,(t-split)/(1-split));
    }
    Object.assign(next,position,{route});
    // Incoming blue air warms after it crosses the mouth. Outgoing air cools outside.
    const inEnvelope = leaving ? t<split : t>split;
    const targetWarmth = inEnvelope ? warm : 0;
    next.warmth += (targetWarmth-next.warmth)*(1-Math.exp(-dt/1.4));
    if (t===1) {
      next.zone = leaving ? 'outside' : 'inside';
      next.route = null;
    }
    return next;
  }
  const inside = p.zone==='inside';
  next.warmth += ((inside?warm:0)-next.warmth)*(1-Math.exp(-dt/1.4));
  // Amplified motion makes the change in thermal energy visible at this scale.
  const speed = inside ? 14+warm*31 : 9;
  next.x += next.vx*speed*dt;
  next.y += next.vy*speed*dt;
  if (inside) {
    const radius = Math.hypot(next.x/78,(next.y+20)/70);
    if (radius>1) {
      next.x /= radius;
      next.y = -20+(next.y+20)/radius;
      const nx = next.x/(78*78),ny = (next.y+20)/(70*70);
      const norm = Math.hypot(nx,ny);
      const dot = next.vx*nx/norm+next.vy*ny/norm;
      next.vx -= 2*dot*nx/norm;
      next.vy -= 2*dot*ny/norm;
    }
  } else {
    const side = p.x<0 ? -1 : 1;
    const distance = next.x*side;
    if (distance<60 || distance>106) {
      next.x = side*clamp(distance,60,106);
      next.vx = distance<60 ? side*Math.abs(next.vx) : -side*Math.abs(next.vx);
    }
    if (next.y<59 || next.y>106) {
      next.y = clamp(next.y,59,106);
      next.vy = next.y===59 ? Math.abs(next.vy) : -Math.abs(next.vy);
    }
  }
  return next;
}

export function advanceAir(air,temperature,elapsed,dt) {
  const particles = air.particles.map(p => moveParticle(p,temperature,dt));
  const target = Math.round(36*293.15/(temperature+273.15));
  const committed = particles.filter(p => p.zone==='inside'||p.zone==='entering').length;
  const travelling = particles.filter(p => p.route).length;
  if (elapsed-air.lastTransfer<.32 || travelling>=4 || committed===target) return {...air,particles};
  const leaving = committed>target;
  const candidates = particles.filter(p => p.zone===(leaving?'inside':'outside'));
  const candidate = leaving ? candidates[0] : candidates.reduce((cold,p) => p.warmth<cold.warmth?p:cold,candidates[0]);
  if (!candidate) return {...air,particles};
  const side = candidate.x<0 ? -1 : 1;
  candidate.zone = leaving ? 'leaving' : 'entering';
  candidate.route = {
    time:0,side,start:{x:candidate.x,y:candidate.y},
    end:leaving ? outsidePoint(candidate.id) : insidePoint(candidate.id),
  };
  return {lastTransfer:elapsed,particles};
}

export function BalloonParticles({air}) {
  return <g pointerEvents="none" aria-hidden="true">
    {air.particles.map(p => {
      const warmth = clamp(p.warmth);
      const color = 'rgb('+Math.round(83+warmth*117)+','+Math.round(145-warmth*16)+','+Math.round(177-warmth*108)+')';
      return <g key={p.id} data-air-particle={p.id} data-zone={p.zone} transform={'translate('+p.x+' '+p.y+')'}>
        {p.zone==='inside'&&warmth>.2&&<path d={'M'+(-p.vx*warmth*8)+' '+(-p.vy*warmth*8)+' L0 0'}
          stroke={color} strokeWidth="1.4" opacity=".35"/>}
        <circle r="3.4" fill={color} stroke="#f6f3df" strokeWidth=".65"/>
      </g>;
    })}
  </g>;
}
