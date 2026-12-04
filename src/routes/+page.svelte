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

	// Shows where a link goes without the protocol: ko-fi.com/saj737
	function handle(url: string | undefined) {
		return (url ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
	}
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
	<button
		class="info-image"
		onclick={() => (lightboxSrc = content.info_left.image ?? null)}
		aria-label="View the price examples full size"
	>
		<img src={content.info_left.image} alt="" />
	</button>
	<div class="info-text">
		<h1>{content.info.title}</h1>
		<h2>{content.instructions.title}</h2>
		{#each paragraphs as paragraph, i (i)}
			<p>{paragraph}</p>
		{/each}
	</div>
	<button
		class="info-image"
		onclick={() => (lightboxSrc = content.info_right.image ?? null)}
		aria-label="View the commission menu full size"
	>
		<img src={content.info_right.image} alt="" />
	</button>
</section>

<section id="order" class="order">
	<h2>{content.order.title}</h2>

	<div class="order-options">
		<a class="order-card" href={content.order_kofi.cta} target="_blank" rel="noopener noreferrer">
			<span class="order-icon"><Coffee size={44} strokeWidth={1.5} /></span>
			<span class="order-text">{content.order_kofi.text}</span>
			<span class="order-handle">{handle(content.order_kofi.cta)}</span>
		</a>

		<span class="order-or">or</span>

		<a
			class="order-card"
			href={content.order_instagram.cta}
			target="_blank"
			rel="noopener noreferrer"
		>
			<span class="order-icon"><Instagram size={44} strokeWidth={1.5} /></span>
			<span class="order-text">{content.order_instagram.text}</span>
			<span class="order-handle">{handle(content.order_instagram.cta)}</span>
		</a>
	</div>

	<p class="order-email">
		<Mail size={24} strokeWidth={1.5} />
		<span>
			{content.order_email.text}
			<a href="mailto:{content.order_email.cta}">{content.order_email.cta}</a>
		</span>
	</p>
	<!-- The artist's fork-and-knife artwork goes here as static/saj/cutlery.png
	     once it is supplied. -->
</section>

<Lightbox src={lightboxSrc} alt="Full-size view" onclose={() => (lightboxSrc = null)} />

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
		max-width: 1400px;
		margin: 0 auto;
		padding: 1.5rem 1.25rem 3rem;
	}

	.info-image {
		display: block;
		width: 100%;
		max-width: 320px;
		/* drop-shadow follows the artwork outline, so cut-out images get no box. */
		filter: drop-shadow(0 10px 18px rgb(35 22 14 / 0.3));
		cursor: zoom-in;
		transition: transform 150ms;
	}

	/* The tall cutting board on the left gets a little more room. */
	.info-image:first-child {
		max-width: 390px;
	}

	/* The clipboard on the right is wide, and its menu text needs the size. */
	.info-image:last-child {
		max-width: 460px;
	}

	.info-image:hover {
		transform: scale(1.02);
	}

	.info-image img {
		display: block;
		width: 100%;
		height: auto;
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
			grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.5fr) minmax(0, 1.35fr);
			gap: 2.5rem;
			padding-top: 2rem;
		}
	}

	.order {
		/* Keeps the heading clear of the sticky header when Contact jumps here. */
		scroll-margin-top: 5.5rem;
		max-width: 60rem;
		margin: 0 auto;
		padding: 1.5rem 1.25rem 4.5rem;
		text-align: center;
	}

	.order h2 {
		margin-bottom: 2rem;
		font-size: clamp(1.9rem, 4vw, 2.6rem);
	}

	/* The two ways to order, side by side with "or" between them; stacked on
	   narrow screens. */
	.order-options {
		display: grid;
		grid-template-columns: 1fr;
		gap: 1rem;
		align-items: stretch;
	}

	@media (min-width: 700px) {
		.order-options {
			grid-template-columns: 1fr auto 1fr;
			gap: 1.5rem;
		}
	}

	.order-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.6rem;
		padding: 2rem 1.5rem 1.75rem;
		border: 1px solid rgb(35 22 14 / 0.25);
		background: rgb(255 255 255 / 0.55);
		color: var(--saj-dark);
		text-decoration: none;
		text-wrap: balance;
		transition:
			border-color 150ms,
			box-shadow 150ms,
			transform 150ms;
	}

	.order-card:hover,
	.order-card:focus-visible {
		border-color: var(--saj-red);
		box-shadow: 0 10px 28px rgb(35 22 14 / 0.18);
		transform: translateY(-3px);
		text-decoration: none;
	}

	.order-icon {
		display: grid;
		place-items: center;
		width: 5rem;
		height: 5rem;
		margin-bottom: 0.4rem;
		border-radius: 9999px;
		background: rgb(214 70 70 / 0.1);
		color: var(--saj-red);
	}

	.order-text {
		font-size: clamp(1.15rem, 2.4vw, 1.35rem);
		line-height: 1.3;
	}

	.order-text::first-letter {
		text-transform: uppercase;
	}

	.order-handle {
		color: var(--saj-red);
		font-size: 1rem;
		overflow-wrap: anywhere;
	}

	.order-or {
		align-self: center;
		font-size: 1.3rem;
		font-style: italic;
		opacity: 0.7;
	}

	.order-email {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 2.25rem;
		padding-top: 1.75rem;
		border-top: 1px solid rgb(35 22 14 / 0.15);
		font-size: 1.1rem;
		overflow-wrap: anywhere;
	}

	/* On phones the address wraps, so the icon sits above the text. */
	@media (max-width: 699px) {
		.order-email {
			flex-direction: column;
			gap: 0.4rem;
		}
	}

	.order-email a {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: var(--saj-red);
		text-underline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.order-card,
		.info-image {
			transition: none;
		}

		.order-card:hover,
		.order-card:focus-visible {
			transform: none;
		}
	}
</style>
