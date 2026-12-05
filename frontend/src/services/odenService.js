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
	}

	if (value.sources !== undefined) {
		if (!Array.isArray(value.sources)) throw new Error('Oden sources must be a list.');
		response.sources = value.sources.map((source) => {
			if (!isRecord(source) || !Number.isInteger(source.chapter) || !Number.isInteger(source.page)) {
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

export async function askOdenTeacher({ question, chapterId, topicId, history = [], signal }) {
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
