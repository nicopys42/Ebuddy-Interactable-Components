const ANIMATIONS = new Set([
	'idle',
	'greeting',
	'explaining',
	'talking',
	'pointing',
	'thinking',
	'listening',
	'encouraging',
	'celebrating',
]);

export function normalizeAnimation(animation) {
	return ANIMATIONS.has(animation) ? animation : 'idle';
}

export function updateAvatarAnimation(model, animation, time, speaking) {
	const state = normalizeAnimation(animation);
	model.group.position.y = 0.12 + Math.sin(time * 1.4) * 0.025;
	model.head.rotation.y = Math.sin(time * 0.48) * 0.055;
	model.head.rotation.x = Math.sin(time * 0.7) * 0.025;

	const explain = state === 'explaining' || state === 'pointing' || state === 'greeting';
	const armMotion = explain ? Math.sin(time * 2.2) * 0.12 : 0;
	model.leftArm.rotation.z = 0.12 + armMotion;
	model.rightArm.rotation.z = -0.12 - armMotion;

	if (state === 'thinking') model.head.rotation.z = Math.sin(time * 0.9) * 0.04 - 0.08;
	else model.head.rotation.z = 0;

	model.speaking = speaking || state === 'talking';
}
