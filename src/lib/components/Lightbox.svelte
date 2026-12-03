<script lang="ts">
	// Full-size view of a single image. Click anywhere or press Escape to close.
	let {
		src,
		alt = '',
		onclose
	}: { src: string | null; alt?: string; onclose: () => void } = $props();

	$effect(() => {
		if (!src) return;
		const previous = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previous;
		};
	});
</script>

<svelte:window onkeydown={(e) => src && e.key === 'Escape' && onclose()} />

{#if src}
	<button class="lightbox" onclick={onclose} aria-label="Close full-size image">
		<img {src} {alt} />
	</button>
{/if}

<style>
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: grid;
		place-items: center;
		padding: 1rem;
		background: rgb(35 22 14 / 0.94);
		cursor: zoom-out;
	}

	/* Fills the screen, so small images are enlarged as well as large ones
	   being fitted. */
	.lightbox img {
		width: 100%;
		height: calc(100vh - 2rem);
		object-fit: contain;
		filter: drop-shadow(0 20px 40px rgb(0 0 0 / 0.5));
	}
</style>
