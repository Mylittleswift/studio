<script lang="ts">
	import { onMount } from 'svelte';
	import {
		DIAGNOSTIC_QUESTIONS,
		JAVA_TOPICS,
		PRACTICE_QUESTIONS,
		RETEST_QUESTIONS,
		type JavaTopic
	} from '#lib/model/javaPractice.ts';
	import JavaAnswerReview from '#lib/components/JavaAnswerReview.svelte';
	import JavaQuestionSet from '#lib/components/JavaQuestionSet.svelte';
	import {
		clearJavaPracticeProgress,
		emptyJavaPracticeProgress,
		loadJavaPracticeProgress,
		saveJavaPracticeProgress,
		type JavaPracticeProgress
	} from '#lib/utils/javaPractice.ts';

	type Stage =
		| 'intro'
		| 'diagnostic'
		| 'review'
		| 'practice'
		| 'practice-results'
		| 'extra-results'
		| 'waiting'
		| 'retest'
		| 'complete';

	const RETEST_DELAY = 7 * 24 * 60 * 60 * 1000;
	const TOPICS: JavaTopic[] = ['loop-bounds', 'array-indexing', 'accumulation'];

	let progress = $state<JavaPracticeProgress>(emptyJavaPracticeProgress());
	let stage = $state<Stage>('intro');
	let diagnosticAnswers = $state<number[]>(emptyAnswers(DIAGNOSTIC_QUESTIONS.length));
	let practiceAnswers = $state<number[]>(emptyAnswers(3));
	let retestAnswers = $state<number[]>(emptyAnswers(RETEST_QUESTIONS.length));
	let selectedTopic = $state<JavaTopic>('loop-bounds');
	let extraPractice = $state(false);
	let now = $state(Date.now());
	let saveError = $state(false);

	const dueAt = $derived((progress.practiceAt ?? 0) + RETEST_DELAY);
	const daysUntilRetest = $derived(Math.max(0, Math.ceil((dueAt - now) / (24 * 60 * 60 * 1000))));
	const diagnosticScore = $derived(
		progress.diagnosticAnswers?.reduce(
			(score, answer, index) => score + Number(answer === DIAGNOSTIC_QUESTIONS[index].answer),
			0
		) ?? 0
	);
	const retestScore = $derived(
		progress.retestAnswers?.reduce(
			(score, answer, index) => score + Number(answer === RETEST_QUESTIONS[index].answer),
			0
		) ?? 0
	);

	function emptyAnswers(length: number): number[] {
		return Array<number>(length).fill(-1);
	}

	onMount(() => {
		progress = loadJavaPracticeProgress();
		selectedTopic = progress.focusTopic;
		diagnosticAnswers = progress.diagnosticAnswers ?? emptyAnswers(DIAGNOSTIC_QUESTIONS.length);
		practiceAnswers = progress.practiceAnswers ?? emptyAnswers(3);
		retestAnswers = progress.retestAnswers ?? emptyAnswers(RETEST_QUESTIONS.length);
		stage = getSavedStage(progress);

		const interval = window.setInterval(() => {
			now = Date.now();
			if (stage === 'waiting' && now >= dueAt) {
				stage = 'retest';
				retestAnswers = emptyAnswers(RETEST_QUESTIONS.length);
			}
		}, 60_000);

		return () => window.clearInterval(interval);
	});

	function getSavedStage(saved: JavaPracticeProgress): Stage {
		if (!saved.diagnosticAnswers || !saved.diagnosticAt) {
			return 'intro';
		}
		if (!saved.practiceAnswers) {
			return 'review';
		}
		if (!saved.practiceAt) {
			return 'practice-results';
		}
		if (saved.retestAnswers && saved.retestAt) {
			return 'complete';
		}
		return Date.now() >= saved.practiceAt + RETEST_DELAY ? 'retest' : 'waiting';
	}

	function saveProgress(next: JavaPracticeProgress) {
		progress = next;
		saveError = !saveJavaPracticeProgress(next);
	}

	function selectAnswer(kind: 'diagnostic' | 'practice' | 'retest', index: number, answer: number) {
		const answers =
			kind === 'diagnostic'
				? diagnosticAnswers
				: kind === 'practice'
					? practiceAnswers
					: retestAnswers;
		const next = [...answers];
		next[index] = answer;
		if (kind === 'diagnostic') {
			diagnosticAnswers = next;
		} else if (kind === 'practice') {
			practiceAnswers = next;
		} else {
			retestAnswers = next;
		}
	}

	function topicCounts(): Record<JavaTopic, { correct: number; total: number }> {
		const counts = Object.fromEntries(
			TOPICS.map((topic) => [topic, { correct: 0, total: 0 }])
		) as Record<JavaTopic, { correct: number; total: number }>;

		DIAGNOSTIC_QUESTIONS.forEach((question, index) => {
			counts[question.topic].total++;
			if (diagnosticAnswers[index] === question.answer) {
				counts[question.topic].correct++;
			}
		});

		return counts;
	}

	function submitDiagnostic() {
		if (diagnosticAnswers.some((answer) => answer < 0)) {
			return;
		}

		const counts = topicCounts();
		selectedTopic = [...TOPICS].sort(
			(a, b) => counts[a].correct / counts[a].total - counts[b].correct / counts[b].total
		)[0];
		saveProgress({
			...emptyJavaPracticeProgress(),
			diagnosticAnswers: [...diagnosticAnswers],
			diagnosticAt: Date.now(),
			focusTopic: selectedTopic
		});
		stage = 'review';
	}

	function startPractice() {
		if (!extraPractice) {
			saveProgress({ ...progress, focusTopic: selectedTopic });
		}
		practiceAnswers = emptyAnswers(3);
		stage = 'practice';
	}

	function submitPractice() {
		if (practiceAnswers.some((answer) => answer < 0)) {
			return;
		}

		if (extraPractice) {
			stage = 'extra-results';
			return;
		}

		saveProgress({
			...progress,
			focusTopic: selectedTopic,
			practiceAnswers: [...practiceAnswers],
			practiceAt: Date.now()
		});
		stage = 'practice-results';
	}

	function startExtraPractice() {
		extraPractice = true;
		stage = 'review';
	}

	function continueToRetest() {
		if (extraPractice) {
			extraPractice = false;
			selectedTopic = progress.focusTopic;
		}
		stage = Date.now() >= dueAt ? 'retest' : 'waiting';
	}

	function submitRetest() {
		if (retestAnswers.some((answer) => answer < 0)) {
			return;
		}

		saveProgress({
			...progress,
			retestAnswers: [...retestAnswers],
			retestAt: Date.now()
		});
		stage = 'complete';
	}

	function restart() {
		if (!confirm('Start over? This clears the practice progress saved in this browser.')) {
			return;
		}

		clearJavaPracticeProgress();
		progress = emptyJavaPracticeProgress();
		diagnosticAnswers = emptyAnswers(DIAGNOSTIC_QUESTIONS.length);
		practiceAnswers = emptyAnswers(3);
		retestAnswers = emptyAnswers(RETEST_QUESTIONS.length);
		extraPractice = false;
		saveError = false;
		stage = 'intro';
	}

	function formatDate(timestamp: number): string {
		return new Date(timestamp).toLocaleDateString(undefined, {
			month: 'long',
			day: 'numeric'
		});
	}
</script>

<section class="mx-auto w-full max-w-4xl space-y-4 px-4 pb-8 font-mono">
	<header class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
		<p class="text-sm tracking-wide uppercase opacity-70">Guided practice &amp; exam prep</p>
		<h1 class="mt-1 text-2xl font-bold">Computer Programming Java</h1>
		<p class="mt-2">
			Practice tracing Java arrays and loops, review common mistakes, and return for a short
			follow-up check after a week. Your progress stays in this browser.
		</p>
	</header>

	{#if saveError}
		<p class="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm" role="alert">
			Progress could not be saved in this browser. You can continue, but it may not be here next
			time.
		</p>
	{/if}

	{#if stage === 'intro'}
		<div class="space-y-4 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
			<h2 class="text-xl font-semibold">Start with a quick check-in</h2>
			<p>
				Six short questions check loop boundaries, array indexes, and running totals. Afterward,
				choose a topic to practice based on your results.
			</p>
			<p class="text-sm opacity-75">
				No account is needed. Answers and progress are saved only in this browser.
			</p>
			<button
				type="button"
				class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
				onclick={() => (stage = 'diagnostic')}
			>
				Start diagnostic
			</button>
		</div>
	{:else if stage === 'diagnostic'}
		<JavaQuestionSet
			title="Diagnostic"
			description="Choose the best answer for each question. You can change your choices before submitting."
			questions={DIAGNOSTIC_QUESTIONS}
			answers={diagnosticAnswers}
			onAnswer={(index: number, answer: number) => selectAnswer('diagnostic', index, answer)}
			onSubmit={submitDiagnostic}
		/>
	{:else if stage === 'review'}
		<div class="space-y-4">
			<div class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<h2 class="text-xl font-semibold">
					{extraPractice ? 'Keep practicing' : `Your diagnostic: ${diagnosticScore} / 6`}
				</h2>
				<p class="mt-1">
					{extraPractice
						? 'Choose any topic for another short practice set. Your scheduled retest and saved results will stay the same.'
						: 'Review each explanation, then choose what you want to practice.'}
				</p>
			</div>

			{#each DIAGNOSTIC_QUESTIONS as question, index (index)}
				<JavaAnswerReview {question} selected={diagnosticAnswers[index]} />
			{/each}

			<div class="space-y-3 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<h2 class="text-lg font-semibold">Choose a practice focus</h2>
				<p class="text-sm">We suggest the topic where you missed the most questions.</p>
				<div class="grid gap-2 sm:grid-cols-3">
					{#each TOPICS as topic (topic)}
						<label
							class={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 ${selectedTopic === topic ? 'border-general-dark dark:border-general-light' : 'border-general-dark/20 dark:border-general-light/20'}`}
						>
							<input
								type="radio"
								name="practice-topic"
								checked={selectedTopic === topic}
								onchange={() => (selectedTopic = topic)}
							/>
							<span>{JAVA_TOPICS[topic]}</span>
						</label>
					{/each}
				</div>
				<button
					type="button"
					class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
					onclick={startPractice}
				>
					Practice {JAVA_TOPICS[selectedTopic]}
				</button>
			</div>
		</div>
	{:else if stage === 'practice'}
		<JavaQuestionSet
			title={`Practice: ${JAVA_TOPICS[selectedTopic]}`}
			description="Try these three new questions. Read the feedback after you submit."
			questions={PRACTICE_QUESTIONS[selectedTopic]}
			answers={practiceAnswers}
			onAnswer={(index: number, answer: number) => selectAnswer('practice', index, answer)}
			onSubmit={submitPractice}
		/>
	{:else if stage === 'practice-results' || stage === 'extra-results'}
		<div class="space-y-4">
			<div class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<h2 class="text-xl font-semibold">
					{stage === 'extra-results' ? 'Extra practice complete' : 'Practice complete'}: {practiceAnswers.filter(
						(answer, index) => answer === PRACTICE_QUESTIONS[selectedTopic][index].answer
					).length} / 3
				</h2>
				<p class="mt-1">
					Review the explanations. {stage === 'extra-results'
						? 'Your original retest schedule is unchanged.'
						: 'Your short retest will be ready in one week.'}
				</p>
			</div>
			{#each PRACTICE_QUESTIONS[selectedTopic] as question, index (index)}
				<JavaAnswerReview {question} selected={practiceAnswers[index]} />
			{/each}
			<button
				type="button"
				class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
				onclick={continueToRetest}
			>
				{stage === 'extra-results' ? 'Back to retest schedule' : 'Save and see review schedule'}
			</button>
		</div>
	{:else if stage === 'waiting'}
		<div class="space-y-3 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
			<h2 class="text-xl font-semibold">Your retest is scheduled</h2>
			<p>
				You practiced {JAVA_TOPICS[selectedTopic].toLowerCase()} on
				{formatDate(progress.practiceAt ?? Date.now())}. Come back in {daysUntilRetest}
				{daysUntilRetest === 1 ? 'day' : 'days'} for three fresh questions.
			</p>
			<p class="text-sm opacity-75">
				This reminder is stored on this device, not sent as a notification.
			</p>
			<button
				type="button"
				class="rounded-full bg-tertiary-light px-5 py-2 font-semibold hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
				onclick={startExtraPractice}
			>
				Practice another topic now
			</button>
			{#if now >= dueAt}
				<button
					type="button"
					class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
					onclick={() => (stage = 'retest')}
				>
					Start retest
				</button>
			{/if}
		</div>
	{:else if stage === 'retest'}
		<JavaQuestionSet
			title="One-week check-in"
			description="These are new questions. See what you can solve now without looking back."
			questions={RETEST_QUESTIONS}
			answers={retestAnswers}
			onAnswer={(index: number, answer: number) => selectAnswer('retest', index, answer)}
			onSubmit={submitRetest}
		/>
	{:else if stage === 'complete'}
		<div class="space-y-4">
			<div class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<p class="text-sm tracking-wide uppercase opacity-70">Retest complete</p>
				<h2 class="mt-1 text-2xl font-bold">{retestScore} / 3</h2>
				<p class="mt-2">
					Diagnostic: {diagnosticScore} / 6 · Retest: {retestScore} / 3
				</p>
				<p class="mt-2 text-sm">
					These scores describe your attempts; they do not by themselves show what caused a change.
				</p>
			</div>
			{#each RETEST_QUESTIONS as question, index (index)}
				<JavaAnswerReview {question} selected={retestAnswers[index]} />
			{/each}
			<button
				type="button"
				class="rounded-full bg-tertiary-light px-5 py-2 font-semibold hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
				onclick={restart}
			>
				Start a new practice cycle
			</button>
		</div>
	{/if}

	{#if progress.diagnosticAt && stage !== 'intro' && stage !== 'diagnostic'}
		<p class="text-right text-xs opacity-70">Progress is saved locally on this device.</p>
	{/if}
</section>
