export function getAvailableVoices() {
	if (typeof window === 'undefined' || !window.speechSynthesis) return [];
	return window.speechSynthesis.getVoices();
}

export function speakText(text, {
	voiceURI = '',
	muted = false,
	onStart = () => {},
	onBoundary = () => {},
	onEnd = () => {},
	onError = () => {},
} = {}) {
	if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
		throw new Error('Speech playback is not supported by this browser.');
	}
	if (typeof text !== 'string' || text.trim().length === 0) {
		throw new Error('There is no teacher explanation to play.');
	}

	const utterance = new window.SpeechSynthesisUtterance(text);
	const voices = window.speechSynthesis.getVoices();
	const selectedVoice = voices.find((voice) => voice.voiceURI === voiceURI);
	if (selectedVoice) {
		utterance.voice = selectedVoice;
		utterance.lang = selectedVoice.lang;
	} else {
		utterance.lang = 'en-IN';
	}
	utterance.volume = muted ? 0 : 1;
	utterance.onstart = onStart;
	utterance.onboundary = (event) => onBoundary({
		charIndex: event.charIndex,
		charLength: event.charLength,
		name: event.name,
	});
	utterance.onend = onEnd;
	utterance.onerror = (event) => onError(event.error || 'Speech playback failed.');

	window.speechSynthesis.cancel();
	window.speechSynthesis.speak(utterance);
	return utterance;
}

export function pauseOrResumeSpeech() {
	if (typeof window === 'undefined' || !window.speechSynthesis) return false;
	if (window.speechSynthesis.paused) {
		window.speechSynthesis.resume();
		return true;
	}
	window.speechSynthesis.pause();
	return false;
}

export function cancelSpeech() {
	if (typeof window !== 'undefined' && window.speechSynthesis) {
		window.speechSynthesis.cancel();
	}
}

export function startVoiceRecognition({
	language = 'en-IN',
	onTranscript,
	onError = () => {},
	onEnd = () => {},
} = {}) {
	if (typeof window === 'undefined') throw new Error('Voice input is not available here.');
	const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
	if (!Recognition) throw new Error('Voice input is not supported by this browser.');

	const recognition = new Recognition();
	recognition.lang = language;
	recognition.continuous = false;
	recognition.interimResults = false;
	recognition.onresult = (event) => {
		const result = event.results?.[event.resultIndex];
		if (result?.isFinal && result[0]?.transcript) onTranscript(result[0].transcript.trim());
	};
	recognition.onerror = (event) => onError(event.error || 'Voice input failed.');
	recognition.onend = onEnd;
	recognition.start();
	return recognition;
}
