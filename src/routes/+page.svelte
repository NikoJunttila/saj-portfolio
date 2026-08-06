<script lang="ts">
	import { Sparkles, Brush, Layers, Heart, Zap, ImagePlay } from '@lucide/svelte';
	import { mergeHomeContent, splitBadges } from '$lib/homeContent';
	// Landing Page
	let { data } = $props();
	let selectedImage: string | null = $state(null);

	const content = $derived(mergeHomeContent(data.records));
	const badges = $derived(splitBadges(content.sheet_badges.text ?? ''));

	const BADGE_VARIANTS = [
		'variant-soft-primary',
		'variant-soft-secondary',
		'variant-soft-tertiary',
		'variant-soft-success',
		'variant-soft-warning'
	];
</script>

<!-- Hero Section -->
<section class="relative h-screen w-full overflow-hidden">
	<!-- Background Image -->
	<div class="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
		<img
			class="w-full h-full object-cover animate-ken-burns"
			src={content.hero.image}
			alt="Hero background"
		/>
	</div>

	<!-- Overlay -->
	<div
		class="absolute top-0 left-0 w-full h-full bg-black/20 z-10 flex flex-col items-center justify-center text-center"
	>
		<div
			class="bg-black/30 p-6 md:p-10 rounded-3xl backdrop-blur-sm max-w-5xl w-[90%] md:w-auto mx-auto mb-8"
		>
			<h1
				class="h1 text-2xl md:text-6xl lg:text-8xl font-bold text-white mb-4 drop-shadow-xl leading-tight animate-slide-up animation-delay-200"
			>
				{content.hero.title}
			</h1>
			<p
				class="text-xl md:text-2xl lg:text-3xl text-white/95 max-w-3xl mx-auto drop-shadow-lg font-medium animate-slide-up animation-delay-500"
			>
				{content.hero.text}
			</p>
		</div>
		<a
			href="/commissions"
			class="btn preset-filled-primary-500 btn-lg text-lg px-8 py-4 shadow-xl hover:scale-105 transition-transform animate-slide-up animation-delay-800"
		>
			{content.hero.cta}
		</a>
	</div>
</section>

<!-- Info Section -->
<section class="container mx-auto px-4 py-16">
	<div class="mb-14">
		<div class="flex items-center gap-3 mb-4">
			<div class="w-1 h-10 rounded-full bg-gradient-to-b from-primary-500 to-secondary-500"></div>
			<h2 class="h2 text-4xl font-bold">{content.offer.title}</h2>
		</div>
		<p class="text-lg opacity-70 leading-relaxed max-w-2xl mb-8">
			{content.offer.text}
		</p>
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-primary-500/15 flex items-center justify-center shrink-0">
					<ImagePlay class="w-5 h-5 text-primary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">{content.offer_card_1.title}</p>
					<p class="text-sm opacity-60">{content.offer_card_1.text}</p>
				</div>
			</div>
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-secondary-500/15 flex items-center justify-center shrink-0">
					<Heart class="w-5 h-5 text-secondary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">{content.offer_card_2.title}</p>
					<p class="text-sm opacity-60">{content.offer_card_2.text}</p>
				</div>
			</div>
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-tertiary-500/15 flex items-center justify-center shrink-0">
					<Zap class="w-5 h-5 text-tertiary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">{content.offer_card_3.title}</p>
					<p class="text-sm opacity-60">{content.offer_card_3.text}</p>
				</div>
			</div>
		</div>
	</div>
	<div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
		<div class="space-y-5">
			<h2 class="h2 text-4xl font-bold">{content.style.title}</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				{content.style.text}
			</p>
			<div class="flex flex-col gap-3 pt-1">
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-primary-500/15 flex items-center justify-center shrink-0">
						<Sparkles class="w-4 h-4 text-primary-500" />
					</div>
					<span class="text-base opacity-85">{content.style_bullet_1.text}</span>
				</div>
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-secondary-500/15 flex items-center justify-center shrink-0">
						<Brush class="w-4 h-4 text-secondary-500" />
					</div>
					<span class="text-base opacity-85">{content.style_bullet_2.text}</span>
				</div>
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-tertiary-500/15 flex items-center justify-center shrink-0">
						<Layers class="w-4 h-4 text-tertiary-500" />
					</div>
					<span class="text-base opacity-85">{content.style_bullet_3.text}</span>
				</div>
			</div>
		</div>
		<button
			class="card p-2 variant-glass-surface shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 cursor-zoom-in"
			onclick={() => (selectedImage = content.style.image ?? null)}
		>
			<img
				src={content.style.image}
				alt="Commission Reference"
				class="w-full h-auto rounded-container-token"
			/>
		</button>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
		<button
			class="card p-2 variant-glass-surface shadow-2xl -rotate-2 hover:rotate-0 transition-transform duration-500 order-2 md:order-1 cursor-zoom-in"
			onclick={() => (selectedImage = content.sheet.image ?? null)}
		>
			<img
				src={content.sheet.image}
				alt="Commission sheet"
				class="w-full h-auto rounded-container-token"
			/>
		</button>
		<div class="space-y-5 order-1 md:order-2">
			<h2 class="h2 text-4xl font-bold">{content.sheet.title}</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				{content.sheet.text}
			</p>
			<div class="flex flex-wrap gap-2 pt-1">
				{#each badges as badge, i (badge + i)}
					<span class="badge {BADGE_VARIANTS[i % BADGE_VARIANTS.length]}">{badge}</span>
				{/each}
			</div>
			<a href="/commissions" class="btn preset-tonal-primary mt-2 w-fit">
				{content.sheet.cta}
			</a>
		</div>
	</div>

	<div class="grid pt-2 grid-cols-1 md:grid-cols-2 gap-8 items-center">
		<div class="space-y-4">
			<h2 class="h2 text-4xl font-bold">{content.terms.title}</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				{content.terms.text}
			</p>
			<a href="/contact" class="btn preset-tonal-secondary mt-4">{content.terms.cta}</a>
		</div>
		<button
			class="card p-2 variant-glass-surface shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 cursor-zoom-in"
			onclick={() => (selectedImage = content.terms.image ?? null)}
		>
			<img
				src={content.terms.image}
				alt="Process and terms info"
				class="w-full h-auto rounded-container-token"
			/>
		</button>
	</div>
</section>

<!-- Lightbox Modal -->
{#if selectedImage}
	<button
		class="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
		onclick={() => (selectedImage = null)}
		aria-label="Close lightbox"
	>
		<img
			src={selectedImage}
			alt="Full screen view"
			class="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
		/>
	</button>
{/if}
