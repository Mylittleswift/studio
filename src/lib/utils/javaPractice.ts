import { readJson, writeJson } from '#lib/utils/storage.ts';
import type { JavaTopic } from '#lib/model/javaPractice.ts';

const PROGRESS_KEY = 'studio.javaPractice.arraysLoops.v1';

export interface JavaPracticeProgress {
	diagnosticAnswers: number[] | null;
	diagnosticAt: number | null;
	focusTopic: JavaTopic;
	practiceAnswers: number[] | null;
	practiceAt: number | null;
	retestAnswers: number[] | null;
	retestAt: number | null;
}

export function emptyJavaPracticeProgress(): JavaPracticeProgress {
	return {
		diagnosticAnswers: null,
		diagnosticAt: null,
		focusTopic: 'loop-bounds',
		practiceAnswers: null,
		practiceAt: null,
		retestAnswers: null,
		retestAt: null
	};
}

function isAnswers(value: unknown, length: number): value is number[] {
	return (
		Array.isArray(value) &&
		value.length === length &&
		value.every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 3)
	);
}

function isJavaPracticeProgress(value: unknown): value is JavaPracticeProgress {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const record = value as Record<string, unknown>;
	const validTopics: JavaTopic[] = ['loop-bounds', 'array-indexing', 'accumulation'];

	return (
		(record.diagnosticAnswers === null || isAnswers(record.diagnosticAnswers, 6)) &&
		(record.diagnosticAt === null ||
			(typeof record.diagnosticAt === 'number' && Number.isFinite(record.diagnosticAt))) &&
		typeof record.focusTopic === 'string' &&
		validTopics.includes(record.focusTopic as JavaTopic) &&
		(record.practiceAnswers === null || isAnswers(record.practiceAnswers, 3)) &&
		(record.practiceAt === null ||
			(typeof record.practiceAt === 'number' && Number.isFinite(record.practiceAt))) &&
		(record.retestAnswers === null || isAnswers(record.retestAnswers, 3)) &&
		(record.retestAt === null ||
			(typeof record.retestAt === 'number' && Number.isFinite(record.retestAt)))
	);
}

export function loadJavaPracticeProgress(): JavaPracticeProgress {
	const saved = readJson<unknown>(PROGRESS_KEY, null);
	return isJavaPracticeProgress(saved) ? saved : emptyJavaPracticeProgress();
}

export function saveJavaPracticeProgress(progress: JavaPracticeProgress): boolean {
	return writeJson(PROGRESS_KEY, progress);
}

export function clearJavaPracticeProgress(): boolean {
	if (typeof localStorage === 'undefined') {
		return false;
	}

	try {
		localStorage.removeItem(PROGRESS_KEY);
		return true;
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.warn(`Unable to clear Java practice progress: ${message}`);
		return false;
	}
}
