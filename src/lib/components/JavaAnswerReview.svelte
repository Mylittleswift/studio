<script lang="ts">
	import type { JavaPracticeQuestion } from '#lib/model/javaPractice.ts';

	let { question, selected }: { question: Omit<JavaPracticeQuestion, 'topic'>; selected: number } =
		$props();
</script>

<article class="space-y-3 rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<h3 class="font-semibold">{question.prompt}</h3>
		<span
			class={`rounded-full px-2 py-1 text-sm ${selected === question.answer ? 'bg-green-500/15 text-green-800 dark:text-green-300' : 'bg-amber-500/15 text-amber-900 dark:text-amber-300'}`}
		>
			{selected === question.answer ? 'Correct' : 'Review this one'}
		</span>
	</div>
	{#if question.code}
		<pre class="overflow-x-auto rounded-xl bg-general-light p-3 text-sm dark:bg-general-dark"><code
				>{question.code}</code
			></pre>
	{/if}
	<p class="text-sm">
		<span class="font-semibold">Your answer:</span>
		{question.options[selected] ?? 'No answer'}
	</p>
	<p class="text-sm">
		<span class="font-semibold">Answer:</span>
		{question.options[question.answer]}
	</p>
	<p>{question.explanation}</p>
</article>
