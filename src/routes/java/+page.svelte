<script lang="ts">
	import Header from '#lib/components/Header.svelte';
	import JavaPractice from '#lib/components/JavaPractice.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />
	<main class="flex-1">
		<JavaPractice />
	</main>
</div>
