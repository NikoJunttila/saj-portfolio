<script lang="ts">
	import { page } from '$app/state';
	import { Home, Images, Brush } from '@lucide/svelte';
</script>

<section
	class="container mx-auto px-4 py-16 min-h-[85vh] flex flex-col items-center justify-center text-center"
>
	<div
		class="card p-10 md:p-16 variant-glass-surface shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 border-2 border-dashed border-surface-500/40 animate-slide-up"
	>
		<p
			class="text-8xl md:text-9xl font-bold bg-gradient-to-br from-primary-500 to-secondary-500 bg-clip-text text-transparent leading-none"
		>
			{page.status}
		</p>
	</div>

	<h1 class="h1 mt-10 mb-3 animate-slide-up animation-delay-200">
		{#if page.status === 404}
			This canvas is still blank
		{:else}
			Something went wrong
		{/if}
	</h1>
	<p class="text-lg opacity-70 max-w-md mb-8 animate-slide-up animation-delay-200">
		{#if page.status === 404}
			The page you're looking for hasn't been drawn yet — but there's plenty of finished work to
			see.
		{:else}
			{page.error?.message || 'An unexpected error occurred. Please try again.'}
		{/if}
	</p>

	<div class="flex flex-wrap justify-center gap-4 animate-slide-up animation-delay-500">
		<a href="/" class="btn preset-filled-primary-500">
			<Home class="w-4 h-4" />
			Back Home
		</a>
		<a href="/gallery" class="btn preset-tonal-secondary">
			<Images class="w-4 h-4" />
			View Gallery
		</a>
		<a href="/commissions" class="btn preset-tonal-primary">
			<Brush class="w-4 h-4" />
			Commissions
		</a>
	</div>
</section>
