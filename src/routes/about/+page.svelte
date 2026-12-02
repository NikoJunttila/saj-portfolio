<script lang="ts">
	import PageBackground from '$lib/components/PageBackground.svelte';
</script>

<PageBackground variant="fade" height="min(42vh, 340px)" />

<section class="about">
	<h1>About</h1>
	<p>More about me and my work is coming soon.</p>
</section>

<style>
	.about {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		min-height: 60vh;
		/* Starts below the background so the text sits on the plain body. */
		padding: min(40vh, 320px) 1.25rem 4rem;
		text-align: center;
	}

	.about h1 {
		font-size: clamp(2.2rem, 5vw, 3.25rem);
	}

	.about p {
		font-size: 1.25rem;
	}
</style>
