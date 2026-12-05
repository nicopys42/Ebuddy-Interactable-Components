import { normalizeAnimation } from './AnimationManager.js';

export function getAvatarState(command, speaking) {
	return {
		animation: speaking ? 'talking' : normalizeAnimation(command?.animation),
		emotion: command?.emotion || 'friendly',
	};
}
