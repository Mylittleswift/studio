<script lang="ts">
	import Header from '#lib/components/Header.svelte';
	import APJavaPractice from '#lib/components/APJavaPractice.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />
	<main class="flex-1">
		<APJavaPractice />
	</main>
</div>
