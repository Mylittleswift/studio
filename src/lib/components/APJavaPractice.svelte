<script lang="ts">
	import { onMount } from 'svelte';
	import JavaAnswerReview from '#lib/components/JavaAnswerReview.svelte';
	import JavaQuestionSet from '#lib/components/JavaQuestionSet.svelte';
	import {
		AP_JAVA_DIAGNOSTIC,
		AP_JAVA_PRACTICE,
		AP_JAVA_TOPICS,
		type APJavaTopic
	} from '#lib/model/apJavaPractice.ts';
	import {
		emptyAPJavaProgress,
		loadAPJavaProgress,
		saveAPJavaProgress,
		type APJavaProgress
	} from '#lib/utils/apJavaPractice.ts';

	const TOPICS = Object.keys(AP_JAVA_TOPICS) as APJavaTopic[];
	const DIAGNOSTIC_QUESTIONS = TOPICS.map((topic) => AP_JAVA_DIAGNOSTIC[topic]);

	let progress = $state<APJavaProgress>(emptyAPJavaProgress());
	let diagnosticAnswers = $state<number[]>(Array<number>(4).fill(-1));
	let practiceAnswers = $state<number[]>(Array<number>(3).fill(-1));
	let selectedTopic = $state<APJavaTopic>('classes');
	let saveError = $state(false);

	const diagnosticScore = $derived(
		(progress.diagnosticAnswers ?? []).reduce(
			(score, answer, index) => score + Number(answer === DIAGNOSTIC_QUESTIONS[index].answer),
			0
		)
	);
	const practiceQuestions = $derived(AP_JAVA_PRACTICE[selectedTopic]);
	const practiceScore = $derived(
		(progress.practiceAnswers ?? []).reduce(
			(score, answer, index) => score + Number(answer === practiceQuestions[index].answer),
			0
		)
	);

	onMount(() => {
		progress = loadAPJavaProgress();
		selectedTopic = progress.focusTopic;
		diagnosticAnswers = progress.diagnosticAnswers ?? Array<number>(4).fill(-1);
		practiceAnswers = progress.practiceAnswers ?? Array<number>(3).fill(-1);
	});

	function save(next: APJavaProgress) {
		progress = next;
		saveError = !saveAPJavaProgress(next);
	}

	function answer(kind: 'diagnostic' | 'practice', index: number, choice: number) {
		const updated = kind === 'diagnostic' ? [...diagnosticAnswers] : [...practiceAnswers];
		updated[index] = choice;

		if (kind === 'diagnostic') {
			diagnosticAnswers = updated;
			save({ ...progress, diagnosticAnswers: updated });
		} else {
			practiceAnswers = updated;
			save({ ...progress, practiceAnswers: updated });
		}
	}

	function startDiagnostic() {
		diagnosticAnswers = Array<number>(4).fill(-1);
		save({ ...progress, stage: 'diagnostic', diagnosticAnswers });
	}

	function submitDiagnostic() {
		if (diagnosticAnswers.some((choice) => choice < 0)) return;

		const counts = Object.fromEntries(TOPICS.map((topic) => [topic, 0])) as Record<
			APJavaTopic,
			number
		>;
		DIAGNOSTIC_QUESTIONS.forEach((question, index) => {
			if (diagnosticAnswers[index] === question.answer) counts[questionTopic(index)]++;
		});

		selectedTopic = [...TOPICS].sort((a, b) => counts[a] - counts[b])[0];
		save({
			...progress,
			stage: 'review',
			focusTopic: selectedTopic,
			diagnosticAnswers: [...diagnosticAnswers]
		});
	}

	function questionTopic(index: number): APJavaTopic {
		return TOPICS[index];
	}

	function startPractice() {
		practiceAnswers = Array<number>(3).fill(-1);
		save({
			...progress,
			stage: 'practice',
			focusTopic: selectedTopic,
			practiceAnswers: [...practiceAnswers]
		});
	}

	function selectTopic(topic: APJavaTopic) {
		selectedTopic = topic;
		save({ ...progress, focusTopic: topic });
	}

	function submitPractice() {
		if (practiceAnswers.some((choice) => choice < 0)) return;
		save({ ...progress, stage: 'results', practiceAnswers: [...practiceAnswers] });
	}

	function restart() {
		if (
			!confirm('Start a new AP Java practice cycle? This replaces progress saved in this browser.')
		) {
			return;
		}

		diagnosticAnswers = Array<number>(4).fill(-1);
		practiceAnswers = Array<number>(3).fill(-1);
		selectedTopic = 'classes';
		saveError = false;
		save({ ...emptyAPJavaProgress() });
	}
</script>

<section class="mx-auto w-full max-w-4xl space-y-4 px-4 pb-8 font-mono">
	<header class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
		<p class="text-sm tracking-wide uppercase opacity-70">
			Advanced guided practice &amp; exam prep
		</p>
		<h1 class="mt-1 text-2xl font-bold">AP Computer Science A (Java)</h1>
		<p class="mt-2">
			Strengthen AP-level Java skills with questions on classes, strings, ArrayLists, and
			two-dimensional arrays. Your progress is saved in this browser.
		</p>
	</header>

	{#if saveError}
		<p class="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm" role="alert">
			Progress could not be saved in this browser. You can continue, but it may not be here next
			time.
		</p>
	{/if}

	{#if progress.stage === 'intro'}
		<div class="space-y-4 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
			<h2 class="text-xl font-semibold">Check your AP Java foundations</h2>
			<p>
				Start with four code-tracing questions. Your results suggest a topic to focus on, followed
				by three exam-style practice questions with explanations.
			</p>
			<button
				type="button"
				class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
				onclick={startDiagnostic}
			>
				Start AP diagnostic
			</button>
		</div>
	{:else if progress.stage === 'diagnostic'}
		<JavaQuestionSet
			title="AP diagnostic"
			description="Trace each snippet carefully. You can change your choices before submitting."
			questions={DIAGNOSTIC_QUESTIONS}
			answers={diagnosticAnswers}
			onAnswer={(index: number, choice: number) => answer('diagnostic', index, choice)}
			onSubmit={submitDiagnostic}
		/>
	{:else if progress.stage === 'review'}
		<div class="space-y-4">
			<div class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<h2 class="text-xl font-semibold">Diagnostic: {diagnosticScore} / 4</h2>
				<p class="mt-1">Review the explanations, then focus your practice on a topic.</p>
			</div>
			{#each DIAGNOSTIC_QUESTIONS as question, index (index)}
				<JavaAnswerReview {question} selected={diagnosticAnswers[index]} />
			{/each}
			<div class="space-y-3 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<h2 class="text-lg font-semibold">Choose a practice focus</h2>
				<p class="text-sm">We suggest the topic where you missed the most questions.</p>
				<div class="grid gap-2 sm:grid-cols-2">
					{#each TOPICS as topic (topic)}
						<label
							class={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 ${selectedTopic === topic ? 'border-general-dark dark:border-general-light' : 'border-general-dark/20 dark:border-general-light/20'}`}
						>
							<input
								type="radio"
								name="ap-practice-topic"
								checked={selectedTopic === topic}
								onchange={() => selectTopic(topic)}
							/>
							<span>{AP_JAVA_TOPICS[topic]}</span>
						</label>
					{/each}
				</div>
				<button
					type="button"
					class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
					onclick={startPractice}
				>
					Practice {AP_JAVA_TOPICS[selectedTopic]}
				</button>
			</div>
		</div>
	{:else if progress.stage === 'practice'}
		<JavaQuestionSet
			title={`Practice: ${AP_JAVA_TOPICS[selectedTopic]}`}
			description="Apply AP Java concepts and review the explanations after submitting."
			questions={practiceQuestions}
			answers={practiceAnswers}
			onAnswer={(index: number, choice: number) => answer('practice', index, choice)}
			onSubmit={submitPractice}
		/>
	{:else}
		<div class="space-y-4">
			<div class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<p class="text-sm tracking-wide uppercase opacity-70">Practice complete</p>
				<h2 class="mt-1 text-2xl font-bold">{practiceScore} / 3</h2>
				<p class="mt-2">{AP_JAVA_TOPICS[selectedTopic]} · Diagnostic: {diagnosticScore} / 4</p>
			</div>
			{#each practiceQuestions as question, index (index)}
				<JavaAnswerReview {question} selected={practiceAnswers[index]} />
			{/each}
			<button
				type="button"
				class="rounded-full bg-tertiary-light px-5 py-2 font-semibold hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
				onclick={restart}
			>
				Start a new AP practice cycle
			</button>
		</div>
	{/if}

	{#if progress.diagnosticAnswers && progress.stage !== 'intro'}
		<p class="text-right text-xs opacity-70">Progress is saved locally on this device.</p>
	{/if}
</section>
