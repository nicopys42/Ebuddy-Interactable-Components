import React, { useState } from 'react';
import { Choices, Scene } from '../chapter2/LabControls.jsx';

const observations = {
  '22 March': { noon:740, ink:'#964426', radius:5 },
  '23 March': { noon:740, ink:'#205877', radius:8 },
  '24 March': { noon:739, ink:'#694075', radius:11 },
};
const dates = Object.keys(observations);
const startMinute = 9 * 60;
const clock = m => Math.floor(m/60)+':'+String(m%60).padStart(2,'0');

// Equinox model for a vertical metre stick at about 23 degrees north.
const north = Math.tan(23*Math.PI/180);
const east = (minute,noon) => Math.tan((minute-noon)*Math.PI/720)/Math.cos(23*Math.PI/180);
// Rotate the ground axes together: the noon tip stays visible beside the stick
// and any east-west displacement increases the drawn shadow length.
const groundAngle = 15*Math.PI/180;
function tip(minute,noon) {
  const across=158*east(minute,noon), away=74*north;
  return {
    x:278+across*Math.cos(groundAngle)+away*Math.sin(groundAngle),
    y:204+across*Math.sin(groundAngle)-away*Math.cos(groundAngle),
  };
}
const shortestTime = (times,noon) => times.reduce((a,b)=>Math.abs(a-noon)<=Math.abs(b-noon)?a:b);

export function Shadow() {
  const [day,setDay]=useState(dates[0]);
  const [minute,setMinute]=useState(startMinute);
  const [marks,setMarks]=useState({});
  const { noon } = observations[day];
  const saved=marks[day] || [];
  const recordedDates=dates.filter(date=>marks[date]?.length);
  const liveTip=tip(minute,noon);
  const length=Math.round(100*Math.hypot(east(minute,noon),north));
  function changeDay(nextDay) {
    if (nextDay === day) return;
    setDay(nextDay);
    setMinute(startMinute);
  }
  function markTip() {
    setMarks(previous=>{
      const times=previous[day] || [];
      if (times.includes(minute)) return previous;
      return {...previous,[day]:[...times,minute].sort((a,b)=>a-b)};
    });
  }
  return <Scene source="Activity 11.3 · pp. 178–179" title="Can a stick tell you when a day has passed?"
    prompt="Slide through the day and mark the shadow tip. Compare the time of the shortest shadow on two dates."
    note="Earth’s rotation makes the Sun appear to cross the sky. The stick’s shadow is shortest when the Sun is highest. The interval between two successive solar noons averages 24 hours.">
    <Choices label="Observation date" items={dates} value={day} onChange={changeDay}/>
    <svg className="sky-art sky-ground" viewBox="0 0 560 243" role="img" aria-label={`One metre stick at ${clock(minute)}, shadow about ${length} centimetres`}>
      <path d="M0 114 Q100 98 189 111 T355 109 T560 109 V243 H0Z" fill="#c5cfa8"/>
      <circle cx={278-64*north-163*east(minute,noon)} cy={32+Math.abs(east(minute,noon))*40} r="16" fill="#ffd077" stroke="#c69040"/>
      <path d={`M278 204 L${liveTip.x} ${liveTip.y}`} stroke="#697763" strokeWidth="7" strokeLinecap="round"/>
      <path d="M278 204 V100" stroke="#926237" strokeWidth="7" strokeLinecap="round"/>
      <text x="290" y="119">1 m</text>
      {recordedDates.map(date=>{
        const {noon:recordedNoon, ink, radius}=observations[date];
        return <g key={date} fill="none" stroke={ink} strokeWidth="2">
          {marks[date].map(m=>{
            const point=tip(m,recordedNoon);
            return <circle key={m} cx={point.x} cy={point.y} r={radius}><title>{date} · {clock(m)}</title></circle>;
          })}
        </g>;
      })}
      <circle cx={liveTip.x} cy={liveTip.y} r="3" fill="#263c37"/>
      <text x="27" y="229">West</text><text x="533" y="229" textAnchor="end">East</text>
    </svg>
    <label className="sky-slider">Time of day<input type="range" min={startMinute} max="900" value={minute} aria-valuetext={clock(minute)} onChange={e=>setMinute(Number(e.target.value))}/><output>{clock(minute)}</output></label>
    <div className="sky-actions"><button type="button" onClick={markTip}>Mark shadow tip</button>
      <output>Shadow length ≈ {length} cm{saved.length>0 && ' · Shortest marked at '+clock(shortestTime(saved,noon))}</output></div>
    {recordedDates.length>0 && <table className="sky-shadow-record">
      <caption>Your shadow marks</caption>
      <thead><tr><th scope="col">Date</th><th scope="col">Marked times</th><th scope="col">Shortest shadow at</th></tr></thead>
      <tbody>{recordedDates.map(date=><tr key={date}>
        <th scope="row"><span className="sky-mark-key" style={{borderColor:observations[date].ink}}/>{date}</th>
        <td>{marks[date].map(clock).join(', ')}</td>
        <td>{clock(shortestTime(marks[date],observations[date].noon))}</td>
      </tr>)}</tbody>
    </table>}
    {dates.slice(1).map((date,index)=>{
      const previous=dates[index];
      if (!marks[previous] || !marks[date]) return null;
      const elapsed=24*60 + shortestTime(marks[date],observations[date].noon)
        - shortestTime(marks[previous],observations[previous].noon);
      return <p key={date} className="sky-feedback">
        Your shortest marks on {previous} and {date} are <strong>{Math.floor(elapsed/60)} h {elapsed%60} min</strong> apart.
      </p>;
    })}
  </Scene>;
}

export function CalendarCycles() {
  const [years,setYears]=useState(1);
  const [extra,setExtra]=useState(false);
  const lunarMonth=29.5;
  const months=years*12+(extra?1:0);
  const solar=365.25*years, lunar=months*lunarMonth, gap=solar-lunar;
  const scaleDays=36;
  return <Scene source="Sections 11.2.1–11.2.3 · pp. 179–182" title="Can twelve Moons keep up with the seasons?"
    prompt="Count up to three years. When the gap is close to a month, try adding a lunar month."
    note="Earth orbits the Sun in about 365¼ days. The extra hours add up to a leap day roughly every four years in a solar calendar. A luni-solar calendar sometimes adds a whole lunar month (Adhika Maasa) to keep its months near the same seasons.">
    <div className="sky-chart">
      <div className="sky-row"><strong>{years} solar {years===1?'year':'years'}</strong><span>≈ {solar.toLocaleString('en-IN')} days</span></div>
      <div className="sky-row"><strong>{months} lunar months</strong><span>≈ {lunar.toLocaleString('en-IN')} days</span></div>
      <strong>Gap after {years===1?'one year':years+' years'} · {gap} days</strong>
      <div className="sky-gap" style={{'--month-position':100*lunarMonth/scaleDays+'%'}}>
        <div className="sky-track" aria-hidden="true"><i style={{width:100*gap/scaleDays+'%'}}/></div>
        <span>One lunar month ≈ 29½ days</span>
      </div>
    </div>
    <label className="sky-slider">Years elapsed<input type="range" min="1" max="3" value={years} onChange={e=>{setYears(Number(e.target.value));setExtra(false)}}/><output>{years}</output></label>
    {years===3 && <button type="button" aria-pressed={extra} onClick={()=>setExtra(!extra)}>{extra?'Remove extra month':'Add an extra lunar month'}</button>}
  </Scene>;
}
