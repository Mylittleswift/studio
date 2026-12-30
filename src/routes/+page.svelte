<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import StudioRow from '#lib/components/StudioRow.svelte';
	import { headers } from '#lib/model/Header.svelte.ts';
	import { studios, studioByKind, type StudioKind } from '#lib/model/Studios.svelte.ts';
	import type { SessionMeta } from '#lib/model/session.ts';
	import { favorites, loadFavorites } from '#lib/state/favorite.svelte.ts';
	import { deleteSession, loadSessionIndex, loadUsageCounts } from '#lib/utils/store.ts';

	let recents = $state<SessionMeta[]>([]);
	let usage = $state<Record<StudioKind, number>>({
		essay: 0,
		code: 0,
		multi: 0,
		short: 0
	});

	const common = $derived([...studios].sort((a, b) => usage[b.kind] - usage[a.kind]));
	const favStudios = $derived(studios.filter((studio) => favorites.includes(studio.kind)));

	onMount(() => {
		loadFavorites();
		refresh();
	});

	function refresh() {
		recents = loadSessionIndex().slice(0, 6);
		usage = loadUsageCounts();
	}

	function removeSession(session: SessionMeta) {
		deleteSession(session.id);
		refresh();
	}

	function formatDate(timestamp: number): string {
		return new Date(timestamp).toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<div class="flex min-h-dvh flex-col">
	<Header {headers} />

	<div class="flex flex-1 flex-col gap-4 px-4 pb-4 lg:flex-row">
		<h1 class="sr-only">Dashboard</h1>

		<aside
			class="flex w-full shrink-0 flex-col gap-2 rounded-2xl bg-secondary-light p-2 font-mono lg:w-64 dark:bg-secondary-dark"
		>
			<a
				class="rounded-xl bg-tertiary-light p-2 text-center transition-colors hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
				href={resolve('/studios')}
			>
				New Studio
			</a>

			<div class="flex-1 space-y-2">
				<h2 class="px-1 font-semibold">Recent Studios</h2>

				{#if recents.length === 0}
					<p class="px-1 text-center">No Studios Yet</p>
				{:else}
					{#each recents as session (session.id)}
						<div class="relative rounded-xl bg-tertiary-light p-2 pr-12 dark:bg-tertiary-dark">
							<a
								href={resolve(
									`${studioByKind[session.kind].href}?id=${encodeURIComponent(session.id)}`
								)}
								class="block min-w-0"
							>
								<span class="block truncate font-semibold">
									{session.title}
								</span>
								<span class="block text-sm opacity-70">
									{formatDate(session.updated)}
								</span>
							</a>

							<button
								type="button"
								class="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-base leading-none transition-colors hover:bg-general-dark/10 dark:hover:bg-general-light/10"
								aria-label={`Delete ${session.title}`}
								onclick={() => removeSession(session)}
							>
								✕
							</button>
						</div>
					{/each}
				{/if}
			</div>

			<a
				class="rounded-xl bg-tertiary-light p-2 text-center transition-colors hover:bg-tertiary-dark/60 dark:bg-tertiary-dark dark:hover:bg-tertiary-light/20"
				href={resolve('/settings')}
			>
				Settings
			</a>
		</aside>

		<main class="min-w-0 flex-1 space-y-8 px-0 font-mono">
			<section class="rounded-2xl bg-secondary-light p-5 dark:bg-secondary-dark">
				<p class="text-sm tracking-wide uppercase opacity-70">New guided practice</p>
				<h2 class="mt-1 text-2xl font-semibold">Java arrays &amp; loops</h2>
				<p class="mt-2 max-w-3xl">
					Trace code, review common mistakes, and get a short follow-up check after a week. Your
					progress stays in this browser.
				</p>
				<a
					href={resolve('/java')}
					class="mt-4 inline-flex rounded-full bg-accent px-5 py-2 font-semibold text-general-light transition-colors hover:bg-accent-hover dark:bg-accent-dark dark:text-general-dark dark:hover:bg-accent-dark-hover"
				>
					Start Java practice
				</a>
			</section>
			<StudioRow title="Your Common Studios" items={common} />
			<StudioRow
				title="Your Favorite Studios"
				items={favStudios}
				empty="Star a studio card to pin it here."
			/>
		</main>
	</div>
</div>
