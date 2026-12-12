export function updateLipSync(model, time, speaking) {
	model.speaking = speaking;
	if (!speaking) model.mouth.scale.y = 0.1;
	else model.mouth.scale.y = 0.12 + Math.abs(Math.sin(time * 12)) * 0.25;
}
