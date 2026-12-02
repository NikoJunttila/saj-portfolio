<script lang="ts" module>
	import { pb } from '$lib/pocketbase';
	import { HOME_COLLECTION, HOME_DEFAULTS } from '$lib/homeContent';

	const DEFAULT_SRC = HOME_DEFAULTS.background.image as string;

	// The image uploaded in the admin, looked up once per visit and shared by
	// every page that does not pass its own `src`.
	let uploaded: Promise<string | null> | undefined;

	function uploadedBackground() {
		uploaded ??= pb
			.collection(HOME_COLLECTION)
			.getFirstListItem('slot = "background"', { requestKey: null })
			.then((record) => (record.image ? pb.files.getURL(record, record.image) : null))
			.catch(() => null);
		return uploaded;
	}
</script>

<script lang="ts">
	// The artist's blurred red/green image. `band` fills its (relative) parent
	// behind the hero; `fade` sits at the top of the page and drips away into
	// the light body; `height` sets how far down it reaches.
	let {
		variant = 'fade',
		src,
		height = 'min(70vh, 720px)'
	}: { variant?: 'band' | 'fade'; src?: string; height?: string } = $props();

	let fetched: string | null = $state(null);
	const image = $derived(src ?? fetched ?? DEFAULT_SRC);

	$effect(() => {
		if (src) return;
		uploadedBackground().then((url) => (fetched = url));
	});
</script>

<div class="bg bg-{variant}" style="--bg-height: {height}" aria-hidden="true">
	<div class="bg-image" style="background-image: url('{image}')"></div>
</div>

<style>
	.bg {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 0;
	}

	.bg-image {
		position: absolute;
		inset: -6%;
		background-size: cover;
		background-position: center;
		transform: scale(1.04);
	}

	/* Soft blend into the light body along the bottom edge. */
	.bg-band {
		mask-image: linear-gradient(to bottom, #000 0%, #000 85%, transparent 100%);
	}

	/* Uneven columns of different lengths, so the edge drips instead of
	   ending on a straight line. */
	.bg-fade {
		bottom: auto;
		height: var(--bg-height);
		mask-image:
			linear-gradient(to bottom, #000 0%, #000 22%, transparent 62%),
			repeating-linear-gradient(
				to right,
				#000 0,
				#000 5%,
				transparent 9%,
				transparent 17%,
				#000 21%,
				#000 23%,
				transparent 29%,
				transparent 41%
			);
		mask-size:
			100% 100%,
			100% 100%;
		mask-composite: add;
	}

	.bg-fade::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, transparent 45%, var(--saj-light) 100%);
	}

	@media (prefers-reduced-motion: no-preference) {
		.bg-image {
			animation: saj-drift 40s ease-in-out infinite alternate;
		}
	}

	@keyframes saj-drift {
		from {
			transform: translate(-2%, -1%) scale(1.04);
		}
		to {
			transform: translate(2%, 1%) scale(1.1);
		}
	}
</style>
