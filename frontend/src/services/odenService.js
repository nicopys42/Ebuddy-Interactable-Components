const ALLOWED_EMOTIONS = new Set([
	'friendly',
	'encouraging',
	'curious',
	'thinking',
	'celebrating',
]);

const ALLOWED_ANIMATIONS = new Set([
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

function isRecord(value) {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requireText(value, field, maxLength = 12000) {
	if (typeof value !== 'string' || value.trim().length === 0 || value.length > maxLength) {
		throw new Error(`Oden response has an invalid ${field}.`);
	}
	return value.trim();
}

export function validateSimulationContext(value) {
	if (value === null || value === undefined) return null;
	if (isRecord(value) && value.simulationType === 'refraction') {
		const validateMedium = (medium, field) => {
			if (!isRecord(medium)) throw new Error(`Simulation context has an invalid ${field}.`);
			return {
				name: requireText(medium.name, `${field}.name`, 60),
				refractiveIndex: Number.isFinite(medium.refractiveIndex) && medium.refractiveIndex > 0
					? medium.refractiveIndex
					: (() => { throw new Error(`Simulation context has an invalid ${field}.refractiveIndex.`); })(),
			};
		};
		if (!Number.isFinite(value.incidentAngle) || value.incidentAngle < 0 || value.incidentAngle > 90) {
			throw new Error('Simulation context has an invalid incident angle.');
		}
		if (value.refractedAngle !== null && (!Number.isFinite(value.refractedAngle) || value.refractedAngle < 0 || value.refractedAngle > 90)) {
			throw new Error('Simulation context has an invalid refracted angle.');
		}
		if (typeof value.totalInternalReflection !== 'boolean') {
			throw new Error('Simulation context has an invalid total internal reflection state.');
		}
		return {
			simulationType: 'refraction',
			medium1: validateMedium(value.medium1, 'medium1'),
			medium2: validateMedium(value.medium2, 'medium2'),
			incidentAngle: value.incidentAngle,
			refractedAngle: value.refractedAngle,
			criticalAngle: Number.isFinite(value.criticalAngle) ? value.criticalAngle : null,
			totalInternalReflection: value.totalInternalReflection,
			bending: ['towards', 'away', 'internal-reflection'].includes(value.bending) ? value.bending : '',
			learningMode: ['learn', 'simulation', 'practice', 'challenge'].includes(value.learningMode) ? value.learningMode : 'simulation',
			studentPrediction: typeof value.studentPrediction === 'string' ? value.studentPrediction.slice(0, 80) : '',
			correctAnswer: typeof value.correctAnswer === 'string' ? value.correctAnswer.slice(0, 80) : '',
			wasCorrect: typeof value.wasCorrect === 'boolean' ? value.wasCorrect : null,
			activityType: ['quick-quiz', 'practice-answer', 'challenge-answer'].includes(value.activityType) ? value.activityType : '',
			question: typeof value.question === 'string' ? value.question.slice(0, 500) : '',
		};
	}
	if (!isRecord(value) || !['concave', 'convex'].includes(value.mirrorType)) {
		throw new Error('Simulation context has an invalid mirror type.');
	}
	if (!Number.isFinite(value.focalLength) || value.focalLength === 0) {
		throw new Error('Simulation context has an invalid focal length.');
	}
	if ((value.mirrorType === 'concave' && value.focalLength >= 0)
		|| (value.mirrorType === 'convex' && value.focalLength <= 0)) {
		throw new Error('Simulation context focal length has the wrong Cartesian sign.');
	}
	if (!(typeof value.objectDistance === 'number' && value.objectDistance > 0)
		&& value.objectDistance !== 'infinity') {
		throw new Error('Simulation context has an invalid object distance.');
	}
	if (value.objectDistance === 'infinity'
		? value.objectDistanceSigned !== -Infinity
		: !Number.isFinite(value.objectDistanceSigned)
			|| value.objectDistanceSigned >= 0
			|| Math.abs(value.objectDistanceSigned + value.objectDistance) > 1e-6) {
		throw new Error('Simulation context object distance has the wrong Cartesian sign.');
	}
	if (!(Number.isFinite(value.imageDistance) || value.imageDistance === 'infinity')) {
		throw new Error('Simulation context has an invalid image distance.');
	}
	if (!['erect', 'inverted'].includes(value.imageOrientation)) {
		throw new Error('Simulation context has an invalid image orientation.');
	}
	if (!['real', 'virtual', 'real (at infinity)'].includes(value.imageNature)) {
		throw new Error('Simulation context has an invalid image nature.');
	}
	return {
		mirrorType: value.mirrorType,
		objectDistance: value.objectDistance,
		objectDistanceSigned: Number.isFinite(value.objectDistanceSigned)
			? value.objectDistanceSigned
			: value.objectDistance === 'infinity' ? 'negative-infinity' : null,
		focalLength: value.focalLength,
		imageDistance: value.imageDistance,
		imageOrientation: value.imageOrientation,
		imageNature: value.imageNature,
		imageSize: typeof value.imageSize === 'string' ? value.imageSize : '',
		imagePosition: typeof value.imagePosition === 'string' ? value.imagePosition : '',
		learningStage: requireText(value.learningStage, 'simulation.learningStage', 120),
		studentPrediction: typeof value.studentPrediction === 'string' ? value.studentPrediction.slice(0, 80) : '',
		correctAnswer: typeof value.correctAnswer === 'string' ? value.correctAnswer.slice(0, 80) : '',
		wasCorrect: typeof value.wasCorrect === 'boolean' ? value.wasCorrect : null,
		activityType: value.activityType === 'challenge-answer' ? value.activityType : '',
		question: typeof value.question === 'string' ? value.question.slice(0, 500) : '',
	};
}

export function validateTeacherResponse(value) {
	if (!isRecord(value)) throw new Error('Oden response must be an object.');

	const response = {
		chapterId: requireText(value.chapterId, 'chapterId', 80),
		topicId: requireText(value.topicId, 'topicId', 120),
		answer: requireText(value.answer, 'answer'),
		language: typeof value.language === 'string' ? value.language : 'en',
		difficulty: typeof value.difficulty === 'string' ? value.difficulty : 'beginner',
		speech: null,
		avatar: null,
		visual: null,
		quiz: null,
		sources: [],
	};

	if (!['en', 'hi'].includes(response.language)) {
		throw new Error('Oden response has an unsupported language.');
	}
	if (!['beginner', 'intermediate', 'advanced'].includes(response.difficulty)) {
		throw new Error('Oden response has an unsupported difficulty.');
	}

	if (value.speech !== undefined && value.speech !== null) {
		if (!isRecord(value.speech)) throw new Error('Oden speech must be an object.');
		response.speech = { text: requireText(value.speech.text, 'speech.text') };
	}

	if (value.avatar !== undefined && value.avatar !== null) {
		if (!isRecord(value.avatar)) throw new Error('Oden avatar command must be an object.');
		const emotion = value.avatar.emotion || 'friendly';
		const animation = value.avatar.animation || 'explaining';
		if (!ALLOWED_EMOTIONS.has(emotion) || !ALLOWED_ANIMATIONS.has(animation)) {
			throw new Error('Oden response requested an unsupported avatar state.');
		}
		response.avatar = { emotion, animation };
	}

	if (value.visual !== undefined && value.visual !== null) {
		if (!isRecord(value.visual)) throw new Error('Oden visual recommendation must be an object.');
		const type = value.visual.type;
		if (!['interactive_diagram', 'static_diagram', 'simulation', 'none'].includes(type)) {
			throw new Error('Oden response requested an unsupported visual type.');
		}
		response.visual = {
			type,
			component: typeof value.visual.component === 'string' ? value.visual.component : '',
		};
	}

	if (value.quiz !== undefined && value.quiz !== null) {
		if (!isRecord(value.quiz)) throw new Error('Oden quiz must be an object.');
		const options = value.quiz.options === undefined ? [] : value.quiz.options;
		if (!Array.isArray(options) || options.some((option) => typeof option !== 'string')) {
			throw new Error('Oden quiz options must be a list of strings.');
		}
		response.quiz = {
			question: requireText(value.quiz.question, 'quiz.question', 2000),
			options: options.slice(0, 8),
			correctAnswer: typeof value.quiz.correctAnswer === 'string' ? value.quiz.correctAnswer : '',
			explanation: typeof value.quiz.explanation === 'string' ? value.quiz.explanation : '',
		};
		if (response.quiz.options.length > 0 && !response.quiz.options.includes(response.quiz.correctAnswer)) {
			throw new Error('Oden quiz answer must match one of its options.');
		}
	}

	if (value.sources !== undefined) {
		if (!Array.isArray(value.sources)) throw new Error('Oden sources must be a list.');
		response.sources = value.sources.map((source) => {
			if (
				!isRecord(source)
				|| !Number.isInteger(source.chapter)
				|| source.chapter < 1
				|| source.chapter > 13
				|| !Number.isInteger(source.page)
				|| source.page < 1
				|| source.page > 232
			) {
				throw new Error('Oden source has an invalid chapter or page.');
			}
			return {
				chapter: source.chapter,
				page: source.page,
				section: typeof source.section === 'string' ? source.section : '',
			};
		});
	}

	return response;
}

export async function askOdenTeacher({ question, chapterId, topicId, history = [], simulation = null, signal }) {
	const endpoint = import.meta.env.VITE_ODEN_TEACHER_URL;
	if (!endpoint) {
		throw new Error('Oden is not configured. Set VITE_ODEN_TEACHER_URL to the approved teacher endpoint.');
	}
	if (typeof question !== 'string' || question.trim().length === 0 || question.length > 2000) {
		throw new Error('Enter a question of 1 to 2000 characters.');
	}

	const response = await fetch(endpoint, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		credentials: 'same-origin',
		signal,
		body: JSON.stringify({
			question: question.trim(),
			context: {
				chapterId,
				topicId,
				history: history.slice(-12).map(({ role, text }) => ({ role, text })),
				simulation: validateSimulationContext(simulation),
			},
		}),
	});

	if (!response.ok) throw new Error(`Oden request failed with status ${response.status}.`);
	let payload;
	try {
		payload = await response.json();
	} catch {
		throw new Error('Oden returned a response that was not valid JSON.');
	}
	return validateTeacherResponse(payload);
}
