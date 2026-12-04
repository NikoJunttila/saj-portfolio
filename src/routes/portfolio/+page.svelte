<script lang="ts">
	import { untrack } from 'svelte';
	import { fade } from 'svelte/transition';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { RecordModel } from 'pocketbase';
	import { X, ChevronLeft, ChevronRight, LoaderCircle, Layers } from '@lucide/svelte';
	import { pb } from '$lib/pocketbase';
	import PageBackground from '$lib/components/PageBackground.svelte';
	import {
		buildMenu,
		groupWorks,
		parseSelection,
		selectionFilter,
		selectionQuery,
		type MenuSection,
		type Selection,
		type TagRow,
		type WorkGroup
	} from '$lib/portfolio';

	const PER_PAGE = 20;
	const DESKTOP = '(min-width: 1024px)';

	// --- Filter menu -------------------------------------------------------
	// Built from the works' own tags. It stays empty until works are tagged
	// (or if the category/year fields do not exist yet); then the page simply
	// shows everything and hides the dropdown.
	let menu: MenuSection[] = $state([]);
	let menuReady = $state(false);
	let menuOpen = $state(false);

	const selection = $derived(menuReady ? parseSelection(page.url.searchParams, menu) : null);
	const filter = $derived(selection ? selectionFilter(selection) : '');

	$effect(() => {
		menuOpen = window.matchMedia(DESKTOP).matches;
		pb.collection('works')
			.getFullList<TagRow>({ fields: 'id,category,year,group_id,created', requestKey: null })
			.then((rows) => (menu = buildMenu(rows)))
			.catch(() => (menu = []))
			.finally(() => (menuReady = true));
	});

	function isSelected(category: string, year: number | null) {
		return selection?.category === category && selection.year === year;
	}

	// null is "All": every work.
	function choose(sel: Selection | null) {
		// The box stays open beside the grid on wide screens; on narrow ones it
		// covers the grid, so it closes once a choice is made.
		if (!window.matchMedia(DESKTOP).matches) menuOpen = false;
		const query = selectionQuery(sel);
		goto(query ? `/portfolio?${query}` : '/portfolio', { noScroll: true, keepFocus: true });
	}

	// --- Works -------------------------------------------------------------
	let works: RecordModel[] = $state([]);
	let currentPage = $state(0);
	let hasMore = $state(true);
	let isLoading = $state(false);
	let loadFailed = $state(false);
	// Bumped whenever the filter changes, so a slow response for the previous
	// filter cannot land in the new grid.
	let generation = 0;

	const groupedWorks = $derived(groupWorks(works));

	async function loadPage(pageNumber: number, activeFilter: string) {
		const mine = generation;
		isLoading = true;
		try {
			const result = await pb.collection('works').getList(pageNumber, PER_PAGE, {
				sort: '-created',
				requestKey: null,
				...(activeFilter ? { filter: activeFilter } : {})
			});
			if (mine !== generation) return;
			works = pageNumber === 1 ? result.items : [...works, ...result.items];
			hasMore = pageNumber < result.totalPages;
			currentPage = pageNumber;
		} catch (err) {
			if (mine !== generation) return;
			if (pageNumber > 1) {
				// Keep what is already shown; just stop asking for more.
				console.error('Error fetching more works:', err);
				hasMore = false;
			} else if (activeFilter) {
				// The filtered query was rejected: drop the menu, which reloads
				// the grid unfiltered.
				menu = [];
			} else {
				console.error('Error fetching works:', err);
				hasMore = false;
				loadFailed = true;
			}
		} finally {
			if (mine === generation) isLoading = false;
		}
	}

	// (Re)load from page 1 once the menu is known and whenever the filter changes.
	$effect(() => {
		if (!menuReady) return;
		const activeFilter = filter;
		untrack(() => {
			generation++;
			works = [];
			currentPage = 0;
			hasMore = true;
			loadFailed = false;
			loadPage(1, activeFilter);
		});
	});

	// Infinite scroll. Re-armed after every page so a grid shorter than the
	// screen keeps loading until it fills or runs out.
	let loadMoreTrigger: HTMLElement | undefined = $state();

	$effect(() => {
		if (!loadMoreTrigger || !hasMore || currentPage === 0) return;
		void works.length;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && !isLoading && hasMore) {
					loadPage(currentPage + 1, filter);
				}
			},
			{ threshold: 0.1 }
		);
		observer.observe(loadMoreTrigger);
		return () => observer.disconnect();
	});

	// --- Lightbox ----------------------------------------------------------
	let selectedGroup: WorkGroup<RecordModel> | null = $state(null);
	let selectedImageIndex = $state(0);

	function openLightbox(group: WorkGroup<RecordModel>) {
		selectedGroup = group;
		selectedImageIndex = 0;
	}

	// Lock page scroll while the lightbox is open; the cleanup also runs when
	// leaving the page with it open (browser Back).
	$effect(() => {
		if (!selectedGroup) return;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = '';
		};
	});

	function closeLightbox() {
		selectedGroup = null;
		selectedImageIndex = 0;
	}

	function nextImage() {
		if (selectedGroup && selectedImageIndex < selectedGroup.items.length - 1) {
			selectedImageIndex++;
		}
	}

	function prevImage() {
		if (selectedImageIndex > 0) selectedImageIndex--;
	}

	const MIN_SWIPE = 50;
	let touchStartX = 0;

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.changedTouches[0].screenX;
	}

	function handleTouchEnd(e: TouchEvent) {
		const distance = e.changedTouches[0].screenX - touchStartX;
		if (Math.abs(distance) < MIN_SWIPE) return;
		if (distance > 0) prevImage();
		else nextImage();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (selectedGroup) {
			if (e.key === 'Escape') closeLightbox();
			if (e.key === 'ArrowRight') nextImage();
			if (e.key === 'ArrowLeft') prevImage();
		} else if (e.key === 'Escape' && !window.matchMedia(DESKTOP).matches) {
			menuOpen = false;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<PageBackground variant="fade" />

<div class="portfolio" class:with-menu={menu.length > 0 && menuOpen}>
	{#if menu.length > 0}
		<div class="filter">
			<button
				class="filter-toggle"
				onclick={() => (menuOpen = !menuOpen)}
				aria-label="Filter works"
				aria-expanded={menuOpen}
				aria-controls="portfolio-filter"
			>
				<span></span><span></span><span></span>
			</button>

			{#if menuOpen}
				<nav id="portfolio-filter" class="filter-box" aria-label="Portfolio categories">
					<button
						class="filter-category filter-all"
						aria-current={selection === null ? 'true' : undefined}
						onclick={() => choose(null)}
					>
						All
					</button>
					{#each menu as section (section.category)}
						<button
							class="filter-category"
							aria-current={isSelected(section.category, null) ? 'true' : undefined}
							onclick={() => choose({ category: section.category, year: null })}
						>
							{section.label}
						</button>
						<ul>
							{#each section.years as year (year)}
								<li>
									<button
										class="filter-year"
										aria-current={isSelected(section.category, year) ? 'true' : undefined}
										onclick={() => choose({ category: section.category, year })}
									>
										{year}
									</button>
								</li>
							{/each}
						</ul>
					{/each}
				</nav>
			{/if}
		</div>
	{/if}

	<div class="works">
		{#if loadFailed}
			<p class="status">The portfolio could not be loaded. Please try again in a moment.</p>
		{:else if works.length === 0 && !isLoading && currentPage > 0}
			<p class="status">No works yet.</p>
		{:else}
			<div class="masonry">
				{#each groupedWorks as group (group.id)}
					{@const work = group.items[0]}
					<button class="tile" onclick={() => openLightbox(group)}>
						{#if work.image}
							<img
								src={pb.files.getURL(work, work.image, { thumb: '600x600' })}
								alt={work.title || 'Artwork'}
								loading="lazy"
							/>
						{:else}
							<span class="tile-empty">No image</span>
						{/if}
						{#if work.title}
							<span class="tile-title">{work.title}</span>
						{/if}
						{#if group.items.length > 1}
							<span class="tile-count" aria-label="{group.items.length} images">
								<Layers size={16} />
								{group.items.length}
							</span>
						{/if}
					</button>
				{/each}
			</div>

			{#if hasMore}
				<div bind:this={loadMoreTrigger} class="status">
					{#if isLoading}
						<LoaderCircle class="animate-spin" size={22} />
						<span>Loading…</span>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</div>

{#if selectedGroup}
	{@const currentWork = selectedGroup.items[selectedImageIndex]}
	<div
		class="lightbox"
		role="dialog"
		aria-modal="true"
		aria-label={currentWork.title || 'Artwork'}
		ontouchstart={handleTouchStart}
		ontouchend={handleTouchEnd}
		transition:fade={{ duration: 150 }}
	>
		<button class="lightbox-backdrop" onclick={closeLightbox} aria-label="Close"></button>

		<button class="lightbox-control lightbox-close" onclick={closeLightbox} aria-label="Close">
			<X size={26} />
		</button>

		{#if selectedImageIndex > 0}
			<button
				class="lightbox-control lightbox-prev"
				onclick={prevImage}
				aria-label="Previous image"
			>
				<ChevronLeft size={28} />
			</button>
		{/if}
		{#if selectedImageIndex < selectedGroup.items.length - 1}
			<button class="lightbox-control lightbox-next" onclick={nextImage} aria-label="Next image">
				<ChevronRight size={28} />
			</button>
		{/if}

		<div class="lightbox-content">
			{#if currentWork.image}
				{#key currentWork.id}
					<img
						src={pb.files.getURL(currentWork, currentWork.image)}
						alt={currentWork.title || 'Artwork'}
						in:fade={{ duration: 150 }}
					/>
				{/key}
			{/if}

			{#if currentWork.title || currentWork.description || selectedGroup.items.length > 1}
				<div class="lightbox-info">
					{#if currentWork.title}
						<h2>{currentWork.title}</h2>
					{/if}
					{#if currentWork.description}
						<p>{currentWork.description}</p>
					{/if}
					{#if selectedGroup.items.length > 1}
						<div class="lightbox-dots" aria-hidden="true">
							{#each selectedGroup.items as item, i (item.id)}
								<span class:current={i === selectedImageIndex}></span>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.portfolio {
		position: relative;
		z-index: 1;
		max-width: 1400px;
		min-height: 70vh;
		margin: 0 auto;
		padding: 1.25rem 1rem 4rem;
	}

	/* --- Filter --- */
	.filter {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		margin-bottom: 1rem;
	}

	.filter-toggle {
		display: flex;
		flex-direction: column;
		gap: 7px;
		padding: 0.5rem;
	}

	.filter-toggle span {
		display: block;
		width: 2.5rem;
		height: 5px;
		background: var(--saj-dark);
	}

	.filter-box {
		position: absolute;
		top: 100%;
		right: 0;
		z-index: 5;
		min-width: 12rem;
		padding: 1.1rem 1.4rem 1.3rem;
		background: var(--saj-dark);
		color: var(--saj-light);
		box-shadow: 0 10px 30px rgb(35 22 14 / 0.35);
	}

	.filter-box ul {
		margin: 0.2rem 0 0.9rem;
	}

	.filter-box ul:last-child {
		margin-bottom: 0;
	}

	.filter-category {
		/* Each entry on its own line, however wide the box is. */
		display: block;
		text-align: left;
		font-size: 1.45rem;
	}

	.filter-all {
		margin-bottom: 0.9rem;
	}

	.filter-year {
		position: relative;
		padding-left: 1.1rem;
		font-size: 1.05rem;
		line-height: 1.7;
	}

	.filter-category:hover,
	.filter-year:hover,
	.filter-category[aria-current] {
		color: var(--saj-red);
	}

	.filter-year[aria-current]::before {
		content: '▸';
		position: absolute;
		left: 0;
	}

	@media (min-width: 1024px) {
		.portfolio {
			padding: 1.5rem 2rem 5rem;
		}

		/* On wide screens the box sits in its own column beside the grid. */
		.portfolio.with-menu {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 13rem;
			column-gap: 2rem;
			align-items: start;
		}

		.with-menu .filter {
			grid-column: 2;
			grid-row: 1;
			position: sticky;
			top: 6rem;
			margin-bottom: 0;
		}

		.with-menu .filter-box {
			position: static;
			width: 100%;
			margin-top: 0.5rem;
		}

		.with-menu .works {
			grid-column: 1;
			grid-row: 1;
		}
	}

	/* --- Grid --- */
	.masonry {
		columns: 1;
		column-gap: 1.25rem;
	}

	@media (min-width: 560px) {
		.masonry {
			columns: 2;
		}
	}

	@media (min-width: 1024px) {
		.masonry {
			columns: 3;
		}
	}

	.tile {
		position: relative;
		display: block;
		width: 100%;
		margin-bottom: 1.25rem;
		break-inside: avoid;
		overflow: hidden;
		box-shadow: 0 8px 26px rgb(35 22 14 / 0.28);
		cursor: zoom-in;
	}

	.tile img {
		display: block;
		width: 100%;
		height: auto;
	}

	.tile-empty {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		background: rgb(35 22 14 / 0.08);
	}

	.tile-title {
		position: absolute;
		inset: auto 0 0 0;
		padding: 2rem 0.9rem 0.7rem;
		background: linear-gradient(to top, rgb(35 22 14 / 0.85), transparent);
		color: var(--saj-light);
		text-align: left;
		opacity: 0;
		transition: opacity 200ms;
	}

	.tile:hover .tile-title,
	.tile:focus-visible .tile-title {
		opacity: 1;
	}

	.tile-count {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.15rem 0.55rem;
		border-radius: 9999px;
		background: rgb(35 22 14 / 0.8);
		color: var(--saj-light);
		font-size: 0.9rem;
	}

	.status {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		min-height: 5rem;
		text-align: center;
	}

	/* --- Lightbox --- */
	.lightbox {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: grid;
		place-items: center;
		padding: 1rem;
		color: var(--saj-light);
	}

	.lightbox-backdrop {
		position: absolute;
		inset: 0;
		background: rgb(35 22 14 / 0.95);
		cursor: zoom-out;
	}

	.lightbox-content {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		max-width: 72rem;
		max-height: 100%;
		pointer-events: none;
	}

	.lightbox-content img {
		max-width: 100%;
		max-height: 74vh;
		object-fit: contain;
		box-shadow: 0 20px 60px rgb(0 0 0 / 0.5);
	}

	.lightbox-info {
		max-width: 40rem;
		text-align: center;
		pointer-events: auto;
	}

	.lightbox-info h2 {
		font-size: 1.6rem;
	}

	.lightbox-info p {
		white-space: pre-wrap;
		opacity: 0.85;
	}

	.lightbox-dots {
		display: flex;
		justify-content: center;
		gap: 0.4rem;
		margin-top: 0.75rem;
	}

	.lightbox-dots span {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 9999px;
		background: rgb(243 243 243 / 0.35);
	}

	.lightbox-dots span.current {
		background: var(--saj-red);
	}

	.lightbox-control {
		position: absolute;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 9999px;
		background: rgb(243 243 243 / 0.12);
		color: var(--saj-light);
	}

	.lightbox-control:hover {
		background: var(--saj-red);
	}

	.lightbox-close {
		top: 1rem;
		right: 1rem;
	}

	.lightbox-prev {
		left: 1rem;
		top: 50%;
		transform: translateY(-50%);
	}

	.lightbox-next {
		right: 1rem;
		top: 50%;
		transform: translateY(-50%);
	}

	@media (prefers-reduced-motion: reduce) {
		.tile-title {
			transition: none;
		}
	}
</style>
