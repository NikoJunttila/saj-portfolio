<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { pendingMigrations, runMigrations, type PendingMigration } from '$lib/migrations';

	let pending = $state<PendingMigration[]>([]);
	let updating = $state(false);
	let updateMessage = $state('');
	let updateError = $state('');

	// 'checking' until PocketBase answers, so a missing box is never ambiguous.
	let dbStatus = $state<'checking' | 'ok' | 'pending' | 'error' | 'not-superuser'>('checking');
	let checkError = $state('');

	const version = __APP_COMMIT__;
	const built = new Date(__APP_BUILT__).toLocaleString('fi-FI', {
		dateStyle: 'short',
		timeStyle: 'short'
	});

	async function checkDatabase() {
		// Only a PocketBase superuser may read or change the database structure;
		// a Google login is an ordinary user and gets refused.
		if (!pb.authStore.isSuperuser) {
			dbStatus = 'not-superuser';
			return;
		}
		dbStatus = 'checking';
		try {
			pending = await pendingMigrations();
			dbStatus = pending.length > 0 ? 'pending' : 'ok';
		} catch (e) {
			checkError = e instanceof Error ? e.message : String(e);
			dbStatus = 'error';
		}
	}

	onMount(checkDatabase);

	async function updateDatabase() {
		updating = true;
		updateError = '';
		try {
			const applied = await runMigrations();
			await checkDatabase();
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
	<p class="mt-10 text-sm opacity-70">
		Version {version}, built {built}. Database:
		{#if dbStatus === 'checking'}
			checking…
		{:else if dbStatus === 'ok'}
			up to date.
		{:else if dbStatus === 'pending'}
			update needed (see the box above).
		{:else if dbStatus === 'not-superuser'}
			not checked. Database updates need the PocketBase superuser: log out, then log in with email
			and password instead of Google.
		{:else}
			could not be checked ({checkError}). Try logging out and in again.
		{/if}
	</p>
</div>
