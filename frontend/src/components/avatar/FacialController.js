export function updateFace(model, time) {
	const blinkCycle = time % 4.7;
	const blink = blinkCycle > 4.53
		? Math.sin(((blinkCycle - 4.53) / 0.17) * Math.PI)
		: 0;
	const speechMovement = model.speaking ? 0.08 + Math.abs(Math.sin(time * 12)) * 0.2 : 0;

	model.eyes.forEach((eye) => {
		eye.scale.y = Math.max(0.08, 1 - blink * 0.92);
	});
	model.mouth.scale.y = model.speaking ? 0.12 + speechMovement : 0.1;
}
