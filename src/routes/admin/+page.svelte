<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { pendingMigrations, runMigrations, type PendingMigration } from '$lib/migrations';

	let pending = $state<PendingMigration[]>([]);
	let updating = $state(false);
	let updateMessage = $state('');
	let updateError = $state('');

	onMount(async () => {
		try {
			pending = await pendingMigrations();
		} catch {
			// Not being able to check must not block the dashboard.
		}
	});

	async function updateDatabase() {
		updating = true;
		updateError = '';
		try {
			const applied = await runMigrations();
			pending = await pendingMigrations();
			updateMessage = `Database updated: ${applied.map((a) => a.migration.description).join('; ')}.`;
		} catch (e) {
			updateError = `Database update failed: ${e instanceof Error ? e.message : e}`;
		} finally {
			updating = false;
		}
	}

	function logout() {
		pb.authStore.clear();
		goto('/');
	}
</script>

<div class="container mx-auto p-4 max-w-2xl">
	<div class="flex justify-between items-center mb-8">
		<h1 class="h1">Admin Dashboard</h1>
		<button class="btn preset-filled-error-500" onclick={logout}> Logout </button>
	</div>

	{#if pending.length > 0}
		<div class="card preset-tonal-warning p-6 mb-8 flex flex-col gap-3">
			<h3 class="h3">Database update needed</h3>
			<ul class="list-disc pl-5">
				{#each pending as { migration, missing } (migration.description)}
					<li>
						{migration.description}
						<span class="opacity-70"
							>(adds {missing.map((f) => f.name).join(', ')} to {migration.collection})</span
						>
					</li>
				{/each}
			</ul>
			<button
				class="btn preset-filled-primary-500 self-start"
				onclick={updateDatabase}
				disabled={updating}
			>
				{updating ? 'Updating…' : 'Update database'}
			</button>
		</div>
	{/if}
	{#if updateMessage}
		<p class="card preset-tonal-success p-4 mb-8">
			{updateMessage} Next: open <a class="anchor" href="/admin/works">Manage Works</a> and press "Tag
			untagged works".
		</p>
	{/if}
	{#if updateError}
		<p class="card preset-tonal-error p-4 mb-8">{updateError}</p>
	{/if}

	<div class="grid grid-cols-1 md:grid-cols-2 gap-8">
		<!-- Frontpage -->
		<a
			href="/admin/frontpage"
			class="card p-8 flex flex-col items-center gap-4 hover:preset-tonal-tertiary transition-colors"
		>
			<h3 class="h3">Edit commission page</h3>
			<p class="opacity-70 text-center">Change the landing page images, texts and links.</p>
		</a>

		<!-- Commissions -->
		<a
			href="/admin/commissions"
			class="card p-8 flex flex-col items-center gap-4 hover:preset-tonal-primary transition-colors"
		>
			<h3 class="h3">Manage Commissions</h3>
			<p class="opacity-70 text-center">View, edit, and delete existing commissions.</p>
		</a>

		<a
			href="/admin/commissions/new"
			class="card p-8 flex flex-col items-center gap-4 hover:preset-tonal-primary transition-colors"
		>
			<h3 class="h3">New Commission</h3>
			<p class="opacity-70 text-center">Create a new commission entry.</p>
		</a>

		<!-- Works -->
		<a
			href="/admin/works"
			class="card p-8 flex flex-col items-center gap-4 hover:preset-tonal-secondary transition-colors"
		>
			<h3 class="h3">Manage Works</h3>
			<p class="opacity-70 text-center">View, edit, and delete gallery items.</p>
		</a>

		<a
			href="/admin/works/create"
			class="card p-8 flex flex-col items-center gap-4 hover:preset-tonal-secondary transition-colors"
		>
			<h3 class="h3">New Work</h3>
			<p class="opacity-70 text-center">Add a new item to the gallery.</p>
		</a>
	</div>
</div>
