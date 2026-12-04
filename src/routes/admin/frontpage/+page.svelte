<script lang="ts">
	import { pb } from '$lib/pocketbase';
	import type { RecordModel } from 'pocketbase';
	import {
		HOME_COLLECTION,
		HOME_DEFAULTS,
		HOME_SLOTS,
		setupHomeCollection
	} from '$lib/homeContent';

	interface SlotEdit {
		title: string;
		text: string;
		cta: string;
		newImage: File | null;
	}

	let records: Record<string, RecordModel> = $state({});
	let edits: Record<string, SlotEdit> = $state({});
	let isLoading = $state(true);
	let needsSetup = $state(false);
	let isSettingUp = $state(false);
	let savingSlot: string | null = $state(null);

	async function loadContent() {
		isLoading = true;
		try {
			const list = await pb.collection(HOME_COLLECTION).getFullList({ requestKey: null });
			records = Object.fromEntries(list.map((r) => [r.slot, r]));
			edits = Object.fromEntries(
				HOME_SLOTS.map(({ key }) => {
					const record = records[key];
					const defaults = HOME_DEFAULTS[key];
					return [
						key,
						{
							title: record?.title || defaults.title || '',
							text: record?.text || defaults.text || '',
							cta: record?.cta || defaults.cta || '',
							newImage: null
						}
					];
				})
			);
			needsSetup = false;
		} catch (err: unknown) {
			if ((err as { status?: number })?.status === 404) {
				needsSetup = true;
			} else {
				console.error('Error fetching frontpage content:', err);
				alert('Failed to load frontpage content');
			}
		} finally {
			isLoading = false;
		}
	}

	$effect(() => {
		loadContent();
	});

	async function runSetup() {
		isSettingUp = true;
		try {
			await setupHomeCollection();
			await loadContent();
		} catch (err) {
			console.error('Error setting up frontpage content:', err);
			alert('Failed to set up frontpage content');
		} finally {
			isSettingUp = false;
		}
	}

	function handleFileSelect(key: string, event: Event) {
		const target = event.target as HTMLInputElement;
		if (target.files && target.files[0]) {
			edits[key].newImage = target.files[0];
		}
	}

	async function save(key: string) {
		const slot = HOME_SLOTS.find((s) => s.key === key);
		if (!slot) return;
		savingSlot = key;

		try {
			const edit = edits[key];
			const formData = new FormData();
			if (slot.fields.includes('title')) formData.append('title', edit.title);
			if (slot.fields.includes('text')) formData.append('text', edit.text);
			if (slot.fields.includes('cta')) formData.append('cta', edit.cta);
			if (edit.newImage) formData.append('image', edit.newImage);

			const record = records[key];
			if (record) {
				records[key] = await pb.collection(HOME_COLLECTION).update(record.id, formData);
			} else {
				formData.append('slot', key);
				records[key] = await pb.collection(HOME_COLLECTION).create(formData);
			}
			edits[key].newImage = null;
		} catch (err) {
			console.error('Error saving slot:', err);
			alert('Failed to save changes');
		} finally {
			savingSlot = null;
		}
	}

	async function resetImage(key: string) {
		const record = records[key];
		if (!record?.image) return;
		savingSlot = key;
		try {
			records[key] = await pb.collection(HOME_COLLECTION).update(record.id, { image: '' });
			edits[key].newImage = null;
		} catch (err) {
			console.error('Error resetting image:', err);
			alert('Failed to reset image');
		} finally {
			savingSlot = null;
		}
	}
</script>

<div class="container mx-auto p-4 max-w-3xl">
	<div class="flex justify-between items-center mb-6">
		<h1 class="h1">Edit commission page</h1>
		<a href="/admin" class="btn preset-tonal">Back</a>
	</div>

	{#if isLoading}
		<div class="flex justify-center p-8">
			<p>Loading...</p>
		</div>
	{:else if needsSetup}
		<div class="card p-8 flex flex-col items-center gap-4 max-w-xl mx-auto text-center">
			<h3 class="h3">One-time setup needed</h3>
			<p class="opacity-70">
				The commission page content collection doesn't exist yet. This creates it in PocketBase and
				fills it with the default texts.
			</p>
			<button class="btn preset-filled-primary-500" onclick={runSetup} disabled={isSettingUp}>
				{#if isSettingUp}
					Setting up...
				{:else}
					Set up commission page content
				{/if}
			</button>
		</div>
	{:else}
		<p class="opacity-70 mb-6">
			Empty fields and slots without an uploaded image fall back to the built-in defaults.
		</p>
		<div class="space-y-6">
			{#each HOME_SLOTS as slot (slot.key)}
				{@const edit = edits[slot.key]}
				{@const record = records[slot.key]}
				{@const isSaving = savingSlot === slot.key}
				<div class="card p-4 space-y-4">
					<h3 class="h3">{slot.label}</h3>

					{#if slot.fields.includes('image')}
						<div class="flex justify-center">
							{#if edit.newImage}
								<img
									src={URL.createObjectURL(edit.newImage)}
									alt="New preview"
									class="max-h-64 rounded-container-token"
								/>
							{:else if record?.image}
								<img
									src={pb.files.getURL(record, record.image)}
									alt={slot.label}
									class="max-h-64 rounded-container-token"
								/>
							{:else}
								<div class="flex flex-col items-center gap-2">
									<img
										src={HOME_DEFAULTS[slot.key].image}
										alt="Default"
										class="max-h-64 rounded-container-token"
									/>
									<span class="text-sm opacity-50">Default image</span>
								</div>
							{/if}
						</div>
					{/if}

					{#if slot.fields.includes('title')}
						<label class="label">
							<span>Title</span>
							<input class="input" type="text" bind:value={edit.title} disabled={isSaving} />
						</label>
					{/if}

					{#if slot.fields.includes('text')}
						<label class="label">
							<span>Text</span>
							{#if slot.textarea}
								<textarea class="textarea" rows="10" bind:value={edit.text} disabled={isSaving}
								></textarea>
							{:else}
								<input class="input" type="text" bind:value={edit.text} disabled={isSaving} />
							{/if}
						</label>
					{/if}

					{#if slot.fields.includes('cta')}
						<label class="label">
							<span>Link / address</span>
							<input class="input" type="text" bind:value={edit.cta} disabled={isSaving} />
						</label>
					{/if}

					{#if slot.fields.includes('image')}
						<label class="label">
							<span>Change Image</span>
							<input
								class="input"
								type="file"
								accept="image/png,image/jpeg,image/webp,image/gif"
								onchange={(e) => handleFileSelect(slot.key, e)}
								disabled={isSaving}
							/>
						</label>
					{/if}

					<div class="flex justify-end gap-4 pt-2">
						{#if slot.fields.includes('image') && record?.image}
							<button
								class="btn preset-tonal"
								onclick={() => resetImage(slot.key)}
								disabled={isSaving}
							>
								Reset to default image
							</button>
						{/if}
						<button
							class="btn preset-filled-primary-500"
							onclick={() => save(slot.key)}
							disabled={isSaving}
						>
							{#if isSaving}
								Saving...
							{:else}
								Save
							{/if}
						</button>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
