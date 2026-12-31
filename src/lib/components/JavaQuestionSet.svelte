<script lang="ts">
	import type { JavaPracticeQuestion } from '#lib/model/javaPractice.ts';

	let {
		title,
		description,
		questions,
		answers,
		onAnswer,
		onSubmit
	}: {
		title: string;
		description: string;
		questions: Omit<JavaPracticeQuestion, 'topic'>[];
		answers: number[];
		onAnswer: (index: number, answer: number) => void;
		onSubmit: () => void;
	} = $props();
</script>

<div class="space-y-4">
	<header class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
		<h2 class="text-xl font-semibold">{title}</h2>
		<p class="mt-1">{description}</p>
	</header>
	{#each questions as question, index (index)}
		<fieldset class="space-y-3 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
			<legend class="font-semibold">{index + 1}. {question.prompt}</legend>
			{#if question.code}
				<pre
					class="overflow-x-auto rounded-xl bg-general-light p-3 text-sm dark:bg-general-dark"><code
						>{question.code}</code
					></pre>
			{/if}
			<div class="space-y-2">
				{#each question.options as option, optionIndex (optionIndex)}
					<label
						class="flex cursor-pointer items-start gap-3 rounded-xl border border-general-dark/20 p-3 hover:bg-tertiary-light/60 dark:border-general-light/20 dark:hover:bg-tertiary-dark/60"
					>
						<input
							type="radio"
							name={`question-${index}`}
							checked={answers[index] === optionIndex}
							onchange={() => onAnswer(index, optionIndex)}
						/>
						<span>{option}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	{/each}
	<button
		type="button"
		class="rounded-full bg-accent px-5 py-2 font-semibold text-general-light hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
		disabled={answers.some((answer) => answer < 0)}
		onclick={onSubmit}
	>
		Submit answers
	</button>
</div>
