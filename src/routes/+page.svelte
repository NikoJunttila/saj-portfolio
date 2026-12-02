<script lang="ts">
	import { Coffee, Instagram, Mail } from '@lucide/svelte';
	import { mergeHomeContent, splitParagraphs } from '$lib/homeContent';
	import PageBackground from '$lib/components/PageBackground.svelte';
	import Lightbox from '$lib/components/Lightbox.svelte';

	// Commission page: the site's landing page.
	let { data } = $props();
	let lightboxSrc: string | null = $state(null);

	const content = $derived(mergeHomeContent(data.records));
	const paragraphs = $derived(splitParagraphs(content.instructions.text ?? ''));
</script>

<section class="hero">
	<PageBackground variant="band" src={content.background.image} />
	<button
		class="hero-button"
		onclick={() => (lightboxSrc = content.hero.image ?? null)}
		aria-label="View the commission sheet full size"
	>
		<img src={content.hero.image} alt="Commission sheet with prices, add-ons and payment methods" />
	</button>
</section>

<section class="info">
	<img class="info-image info-left" src={content.info_left.image} alt="" />
	<div class="info-text">
		<h1>{content.info.title}</h1>
		<h2>{content.instructions.title}</h2>
		{#each paragraphs as paragraph, i (i)}
			<p>{paragraph}</p>
		{/each}
	</div>
	<img class="info-image info-right" src={content.info_right.image} alt="" />
</section>

<section id="order" class="order">
	<div class="order-body">
		<h2>{content.order.title}</h2>

		<p>{content.order_kofi.text}</p>
		<a
			class="order-icon"
			href={content.order_kofi.cta}
			target="_blank"
			rel="noopener noreferrer"
			aria-label="Ko-fi"
		>
			<Coffee size={52} strokeWidth={1.5} />
		</a>

		<p class="order-or">Or</p>

		<p>{content.order_instagram.text}</p>
		<a
			class="order-icon"
			href={content.order_instagram.cta}
			target="_blank"
			rel="noopener noreferrer"
			aria-label="Instagram"
		>
			<Instagram size={52} strokeWidth={1.5} />
		</a>

		<p class="order-email">
			<Mail size={26} strokeWidth={1.5} />
			<span>
				{content.order_email.text}
				<a href="mailto:{content.order_email.cta}">{content.order_email.cta}</a>
			</span>
		</p>
	</div>
	<!-- The artist's fork-and-knife artwork goes here as static/saj/cutlery.png
	     once it is supplied. -->
</section>

<Lightbox
	src={lightboxSrc}
	alt="Commission sheet, full size"
	onclose={() => (lightboxSrc = null)}
/>

<style>
	.hero {
		position: relative;
		padding: clamp(1rem, 4vw, 2.75rem) clamp(0.75rem, 4vw, 3rem) clamp(1.5rem, 5vw, 3.5rem);
	}

	.hero-button {
		position: relative;
		z-index: 1;
		display: block;
		width: 100%;
		max-width: 1100px;
		margin: 0 auto;
		cursor: zoom-in;
		box-shadow: 0 12px 40px rgb(35 22 14 / 0.35);
	}

	.hero-button img {
		display: block;
		width: 100%;
		height: auto;
	}

	.info {
		display: grid;
		grid-template-columns: 1fr;
		gap: 2rem;
		align-items: center;
		justify-items: center;
		max-width: 1250px;
		margin: 0 auto;
		padding: 1.5rem 1.25rem 3rem;
	}

	.info-image {
		width: 100%;
		max-width: 320px;
		height: auto;
		box-shadow: 0 10px 30px rgb(35 22 14 / 0.25);
	}

	.info-text {
		max-width: 34rem;
	}

	.info-text h1 {
		font-size: clamp(2rem, 4.5vw, 3rem);
		line-height: 1.15;
		text-align: center;
	}

	.info-text h2 {
		margin: 0.4rem 0 1.25rem;
		font-size: clamp(1.6rem, 3.5vw, 2.25rem);
		color: var(--saj-red);
		text-align: center;
	}

	.info-text p {
		white-space: pre-line;
		line-height: 1.55;
	}

	.info-text p + p {
		margin-top: 1rem;
	}

	@media (min-width: 900px) {
		.info {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) minmax(0, 1fr);
			gap: 2.5rem;
			padding-top: 2rem;
		}
	}

	.order {
		/* Keeps the heading clear of the sticky header when Contact jumps here. */
		scroll-margin-top: 5.5rem;
		padding: 1rem 1.25rem 4rem;
		text-align: center;
	}

	.order-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		font-size: clamp(1.1rem, 2.5vw, 1.3rem);
		text-wrap: balance;
	}

	.order h2 {
		margin-bottom: 1rem;
		font-size: clamp(1.9rem, 4vw, 2.6rem);
	}

	.order-icon {
		color: var(--saj-red);
		transition: transform 150ms;
	}

	.order-icon:hover {
		transform: scale(1.12);
	}

	.order-or {
		margin-top: 0.5rem;
	}

	.order-email {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 1.25rem;
		font-size: 1.15rem;
		overflow-wrap: anywhere;
	}

	.order-email a {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: var(--saj-red);
		text-underline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.order-icon {
			transition: none;
		}
	}
</style>
