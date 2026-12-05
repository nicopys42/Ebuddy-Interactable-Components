import React, { useState } from 'react';

const CENTER_X = 320;
const MIRROR_Y = 238;
const RAY_LENGTH = 174;
const ARC_RADIUS = 43;

export default function ReflectionGame() {
	const [incidentAngle, setIncidentAngle] = useState(35);
	const radians = (incidentAngle * Math.PI) / 180;
	const rayOffsetX = RAY_LENGTH * Math.sin(radians);
	const rayOffsetY = RAY_LENGTH * Math.cos(radians);
	const arcOffsetX = ARC_RADIUS * Math.sin(radians);
	const arcOffsetY = ARC_RADIUS * Math.cos(radians);
	const hatchMarks = Array.from({ length: 19 }, (_, index) => 38 + index * 31);

	return (
		<section className="reflection-lab" aria-label="Plane mirror reflection simulation">
			<header className="reflection-lab-header">
				<div>
					<p>INTERACTIVE DIAGRAM · NCERT 9.1</p>
					<h2>Law of reflection</h2>
				</div>
				<span>Plane mirror</span>
			</header>

			<svg
				className="reflection-diagram"
				viewBox="0 0 640 310"
				role="img"
				aria-label={`Incident angle ${incidentAngle} degrees; reflected angle ${incidentAngle} degrees.`}
			>
				<line x1="42" y1={MIRROR_Y} x2="598" y2={MIRROR_Y} className="mirror-surface" />
				{hatchMarks.map((x) => (
					<line
						key={x}
						x1={x}
						y1={MIRROR_Y + 2}
						x2={x - 11}
						y2={MIRROR_Y + 19}
						className="mirror-hatch"
					/>
				))}
				<line
					x1={CENTER_X}
					y1={MIRROR_Y}
					x2={CENTER_X}
					y2={34}
					className="normal-ray"
				/>
				<line
					x1={CENTER_X - rayOffsetX}
					y1={MIRROR_Y - rayOffsetY}
					x2={CENTER_X}
					y2={MIRROR_Y}
					className="incident-ray"
				/>
				<line
					x1={CENTER_X}
					y1={MIRROR_Y}
					x2={CENTER_X + rayOffsetX}
					y2={MIRROR_Y - rayOffsetY}
					className="reflected-ray"
				/>
				<path
					d={`M ${CENTER_X} ${MIRROR_Y - ARC_RADIUS} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 0 ${CENTER_X - arcOffsetX} ${MIRROR_Y - arcOffsetY}`}
					className="angle-arc"
				/>
				<path
					d={`M ${CENTER_X} ${MIRROR_Y - ARC_RADIUS} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${CENTER_X + arcOffsetX} ${MIRROR_Y - arcOffsetY}`}
					className="angle-arc"
				/>
				<circle cx={CENTER_X} cy={MIRROR_Y} r="6" className="ray-contact" />
				<text x={CENTER_X - 44} y={MIRROR_Y - 49} className="angle-label">i = {incidentAngle}°</text>
				<text x={CENTER_X + 18} y={MIRROR_Y - 49} className="angle-label">r = {incidentAngle}°</text>
				<text x="505" y={MIRROR_Y + 47} className="diagram-label">plane mirror</text>
				<text x={CENTER_X + 10} y="53" className="diagram-label">normal</text>
			</svg>

			<div className="reflection-controls">
				<label htmlFor="incident-angle">Angle of incidence</label>
				<input
					id="incident-angle"
					type="range"
					min="15"
					max="75"
					step="1"
					value={incidentAngle}
					onChange={(event) => setIncidentAngle(Number(event.target.value))}
				/>
				<output htmlFor="incident-angle">{incidentAngle}°</output>
			</div>
			<p className="reflection-result">
				Measured from the normal: <strong>i = r = {incidentAngle}°</strong>
			</p>
		</section>
	);
}
