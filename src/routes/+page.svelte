<script lang="ts">
	import { Sparkles, Brush, Layers, Heart, Zap, ImagePlay } from '@lucide/svelte';
	// Landing Page
	let selectedImage: string | null = $state(null);
</script>

<!-- Hero Section -->
<section class="relative h-screen w-full overflow-hidden">
	<!-- Background Image -->
	<div class="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
		<img
			class="w-full h-full object-cover animate-ken-burns"
			src="/city_streets.webp"
			alt="City streets"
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
				Art Commissions
			</h1>
			<p
				class="text-xl md:text-2xl lg:text-3xl text-white/95 max-w-3xl mx-auto drop-shadow-lg font-medium animate-slide-up animation-delay-500"
			>
				Bring your characters to life with high-quality, custom illustrations.
			</p>
		</div>
		<a
			href="/commissions"
			class="btn preset-filled-primary-500 btn-lg text-lg px-8 py-4 shadow-xl hover:scale-105 transition-transform animate-slide-up animation-delay-800"
		>
			Commission Me
		</a>
	</div>
</section>

<!-- Info Section -->
<section class="container mx-auto px-4 py-16">
	<div class="mb-14">
		<div class="flex items-center gap-3 mb-4">
			<div class="w-1 h-10 rounded-full bg-gradient-to-b from-primary-500 to-secondary-500"></div>
			<h2 class="h2 text-4xl font-bold">What I Offer</h2>
		</div>
		<p class="text-lg opacity-70 leading-relaxed max-w-2xl mb-8">
			Custom character illustrations tailored to your vision — explore my style, browse the
			commission sheet, and reach out whenever you're ready.
		</p>
		<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-primary-500/15 flex items-center justify-center shrink-0">
					<ImagePlay class="w-5 h-5 text-primary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">Original Characters</p>
					<p class="text-sm opacity-60">Bring your OC to life exactly as you imagined</p>
				</div>
			</div>
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-secondary-500/15 flex items-center justify-center shrink-0">
					<Heart class="w-5 h-5 text-secondary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">Client-First Process</p>
					<p class="text-sm opacity-60">Revisions included, updates at every step</p>
				</div>
			</div>
			<div class="card p-5 variant-glass-surface flex items-start gap-4">
				<div class="w-10 h-10 rounded-full bg-tertiary-500/15 flex items-center justify-center shrink-0">
					<Zap class="w-5 h-5 text-tertiary-500" />
				</div>
				<div>
					<p class="font-semibold mb-0.5">Clear Pricing</p>
					<p class="text-sm opacity-60">No surprises — see exactly what you get</p>
				</div>
			</div>
		</div>
	</div>
	<div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
		<div class="space-y-5">
			<h2 class="h2 text-4xl font-bold">My Style</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				I specialize in character design and illustration, focusing on expressive poses and vibrant
				colors. Whether you need a reference sheet, a full illustration, or a simple sketch, I'm
				here to help you visualize your ideas.
			</p>
			<div class="flex flex-col gap-3 pt-1">
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-primary-500/15 flex items-center justify-center shrink-0">
						<Sparkles class="w-4 h-4 text-primary-500" />
					</div>
					<span class="text-base opacity-85">Expressive poses & dynamic compositions</span>
				</div>
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-secondary-500/15 flex items-center justify-center shrink-0">
						<Brush class="w-4 h-4 text-secondary-500" />
					</div>
					<span class="text-base opacity-85">Vibrant colors & polished rendering</span>
				</div>
				<div class="flex items-center gap-3">
					<div class="w-9 h-9 rounded-full bg-tertiary-500/15 flex items-center justify-center shrink-0">
						<Layers class="w-4 h-4 text-tertiary-500" />
					</div>
					<span class="text-base opacity-85">Sketches, busts, full-body & ref sheets</span>
				</div>
			</div>
		</div>
		<button
			class="card p-2 variant-glass-surface shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 cursor-zoom-in"
			onclick={() => (selectedImage = '/comm_ref.png')}
		>
			<img
				src="/comm_ref.png"
				alt="Commission Reference"
				class="w-full h-auto rounded-container-token"
			/>
		</button>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
		<button
			class="card p-2 variant-glass-surface shadow-2xl -rotate-2 hover:rotate-0 transition-transform duration-500 order-2 md:order-1 cursor-zoom-in"
			onclick={() => (selectedImage = '/comm_sheet.gif')}
		>
			<img
				src="/comm_sheet.gif"
				alt="Commission sheet"
				class="w-full h-auto rounded-container-token"
			/>
		</button>
		<div class="space-y-5 order-1 md:order-2">
			<h2 class="h2 text-4xl font-bold">Commission Sheet</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				Take a look at everything I currently offer — from quick sketches to fully rendered
				illustrations. Each tier is clearly priced so you know exactly what you're getting before
				we even start.
			</p>
			<div class="flex flex-wrap gap-2 pt-1">
				<span class="badge variant-soft-primary">✏️ Sketch</span>
				<span class="badge variant-soft-secondary">🎨 Full Color</span>
				<span class="badge variant-soft-tertiary">👤 Bust / Half-body</span>
				<span class="badge variant-soft-success">🖼️ Full Body</span>
				<span class="badge variant-soft-warning">✨ Extras & Add-ons</span>
			</div>
			<a href="/commissions" class="btn preset-tonal-primary mt-2 w-fit">
				See Current Commissions →
			</a>
		</div>
	</div>

	<div class="grid pt-2 grid-cols-1 md:grid-cols-2 gap-8 items-center">
		<div class="space-y-4">
			<h2 class="h2 text-4xl font-bold">Process & Terms</h2>
			<p class="text-lg opacity-80 leading-relaxed">
				I work closely with each client from first message to final delivery. Payment is taken
				upfront, revisions are included, and I keep you in the loop at every stage. Please review
				my full terms before reaching out.
			</p>
			<a href="/contact" class="btn preset-tonal-secondary mt-4"> Get in Touch </a>
		</div>
		<button
			class="card p-2 variant-glass-surface shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 cursor-zoom-in"
			onclick={() => (selectedImage = '/additional_info.webp')}
		>
			<img
				src="/additional_info.webp"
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
