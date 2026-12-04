<script lang="ts">
	// Page backgrounds in the artist's red/green palette.
	//
	// `band`: the artist's blurred image, filling its (relative) parent behind
	// the commission sheet.
	//
	// `fade`: sits at the top of a page and drips away into the light body.
	// It is drawn from soft colour shapes rather than the image, because the
	// image's details read as noise once nothing is covering it. `height` sets
	// how far down it reaches.
	let {
		variant = 'fade',
		src = '/saj/background.png',
		height = 'min(70vh, 720px)'
	}: { variant?: 'band' | 'fade'; src?: string; height?: string } = $props();

	const RED = 'var(--saj-red)';
	const GREEN = 'var(--saj-green)';
	const PINK = 'color-mix(in srgb, var(--saj-red) 45%, var(--saj-light))';

	// Wide pools of colour along the top edge: [left %, width %, height %, colour]
	const POOLS: [number, number, number, string][] = [
		[-6, 34, 62, RED],
		[20, 30, 48, GREEN],
		[42, 26, 58, PINK],
		[60, 32, 44, GREEN],
		[84, 24, 60, RED]
	];

	// Drips of different lengths hanging from the pools: [left %, width %, height %, colour]
	const DRIPS: [number, number, number, string][] = [
		[2, 5, 72, RED],
		[11, 3, 46, PINK],
		[19, 6, 88, GREEN],
		[31, 4, 56, RED],
		[39, 3, 96, PINK],
		[49, 6, 62, GREEN],
		[60, 4, 82, RED],
		[69, 3, 50, GREEN],
		[78, 6, 92, PINK],
		[90, 4, 66, RED]
	];
</script>

{#if variant === 'band'}
	<div class="bg bg-band" aria-hidden="true">
		<div class="bg-image" style="background-image: url('{src}')"></div>
	</div>
{:else}
	<div class="bg bg-fade" style="--bg-height: {height}" aria-hidden="true">
		<div class="layer pools">
			{#each POOLS as [left, width, poolHeight, colour], i (i)}
				<span style="left: {left}%; width: {width}%; height: {poolHeight}%; background: {colour}"
				></span>
			{/each}
		</div>
		<div class="layer drips">
			{#each DRIPS as [left, width, dripHeight, colour], i (i)}
				<span style="left: {left}%; width: {width}%; height: {dripHeight}%; background: {colour}"
				></span>
			{/each}
		</div>
	</div>
{/if}

<style>
	.bg {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 0;
	}

	/* --- band: the artist's image --- */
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

	/* --- fade: soft colour pools with drips --- */
	.bg-fade {
		bottom: auto;
		height: var(--bg-height);
		background: linear-gradient(to bottom, var(--saj-green), transparent 45%);
		/* Everything thins out towards the bottom, so drips end softly. */
		mask-image: linear-gradient(to bottom, #000 0%, #000 25%, transparent 100%);
	}

	.layer {
		position: absolute;
		/* Wider than the page so drifting never uncovers an edge. */
		inset: 0 -8%;
	}

	.layer span {
		position: absolute;
		top: 0;
	}

	/* The blur is what turns plain shapes into paint: neighbours bleed into
	   each other and no edge stays sharp. */
	.pools {
		filter: blur(48px);
		opacity: 0.9;
	}

	.pools span {
		top: -18%;
		border-radius: 50%;
	}

	.drips {
		filter: blur(22px);
		opacity: 0.75;
	}

	.drips span {
		border-radius: 0 0 9999px 9999px;
	}

	/* The two layers slide slowly against each other, so the colours shift
	   without anything visibly travelling. */
	@media (prefers-reduced-motion: no-preference) {
		.bg-image {
			animation: saj-drift 40s ease-in-out infinite alternate;
		}

		.pools {
			animation: saj-sway 34s ease-in-out infinite alternate;
		}

		.drips {
			animation: saj-sway 46s ease-in-out infinite alternate-reverse;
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

	@keyframes saj-sway {
		from {
			transform: translateX(-4%);
		}
		to {
			transform: translateX(4%);
		}
	}
</style>
