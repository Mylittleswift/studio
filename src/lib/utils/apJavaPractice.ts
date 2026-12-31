import { readJson, writeJson } from '#lib/utils/storage.ts';
import type { APJavaTopic } from '#lib/model/apJavaPractice.ts';

const PROGRESS_KEY = 'studio.apJavaPractice.v1';

export type APJavaStage = 'intro' | 'diagnostic' | 'review' | 'practice' | 'results';

export interface APJavaProgress {
	stage: APJavaStage;
	diagnosticAnswers: number[] | null;
	focusTopic: APJavaTopic;
	practiceAnswers: number[] | null;
}

export function emptyAPJavaProgress(): APJavaProgress {
	return {
		stage: 'intro',
		diagnosticAnswers: null,
		focusTopic: 'classes',
		practiceAnswers: null
	};
}

function validAnswers(value: unknown, length: number): value is number[] {
	return (
		Array.isArray(value) &&
		value.length === length &&
		value.every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 3)
	);
}

function isAPJavaProgress(value: unknown): value is APJavaProgress {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const record = value as Record<string, unknown>;
	const topics = Object.keys({
		classes: true,
		strings: true,
		arraylist: true,
		'two-d-arrays': true
	}) as APJavaTopic[];
	const stages: APJavaStage[] = ['intro', 'diagnostic', 'review', 'practice', 'results'];

	return (
		typeof record.stage === 'string' &&
		stages.includes(record.stage as APJavaStage) &&
		(record.diagnosticAnswers === null || validAnswers(record.diagnosticAnswers, 4)) &&
		typeof record.focusTopic === 'string' &&
		topics.includes(record.focusTopic as APJavaTopic) &&
		(record.practiceAnswers === null || validAnswers(record.practiceAnswers, 3))
	);
}

export function loadAPJavaProgress(): APJavaProgress {
	const saved = readJson<unknown>(PROGRESS_KEY, null);
	return isAPJavaProgress(saved) ? saved : emptyAPJavaProgress();
}

export function saveAPJavaProgress(progress: APJavaProgress): boolean {
	return writeJson(PROGRESS_KEY, progress);
}
