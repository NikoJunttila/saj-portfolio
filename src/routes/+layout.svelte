<script lang="ts">
	import './layout.css';
	import { goto, onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { pb } from '$lib/pocketbase';
	import { siteConfig } from '$lib/config';

	let { children } = $props();
	let isMenuOpen = $state(false);
	let isLoggedIn = $state(pb.authStore.isValid);
	let commissionsOpen = $state(false);

	// Contact is the order section at the bottom of the landing page, not a
	// page of its own (path: null).
	const NAV = [
		{ href: '/', label: 'Commissions', path: '/' },
		{ href: '/portfolio', label: 'Portfolio', path: '/portfolio' },
		{ href: '/#order', label: 'Contact', path: null },
		{ href: '/about', label: 'About', path: '/about' }
	];

	// True while the order section is what the visitor is looking at on the
	// landing page. Then Contact is highlighted instead of Commissions.
	let orderInView = $state(false);

	$effect(() => {
		if (page.url.pathname !== '/') {
			orderInView = false;
			return;
		}
		const update = () => {
			const order = document.getElementById('order');
			if (!order) return;
			const reachedSection = order.getBoundingClientRect().top < window.innerHeight * 0.65;
			const atBottom =
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
			orderInView = reachedSection || atBottom;
		};
		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);
		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	});

	function isActive(path: string | null) {
		const current = page.url.pathname;
		if (path === null) return current === '/' && orderInView;
		if (path === '/') return current === '/' && !orderInView;
		return current === path || current.startsWith(path + '/');
	}

	function closeMenu() {
		isMenuOpen = false;
	}

	$effect(() => {
		const unsubAuth = pb.authStore.onChange(() => {
			isLoggedIn = pb.authStore.isValid;
		});

		pb.collection('settings')
			.getList(1, 1)
			.then((res) => {
				if (res.items.length > 0) {
					commissionsOpen = res.items[0].commissions_open;
				}
			})
			.catch(() => {});

		pb.collection('settings')
			.subscribe('*', (e) => {
				if (e.action === 'update' || e.action === 'create') {
					commissionsOpen = e.record.commissions_open;
				}
			})
			.catch(() => {});

		return () => {
			unsubAuth();
			pb.collection('settings').unsubscribe('*');
		};
	});

	function handleLogout() {
		pb.authStore.clear();
		goto('/');
		closeMenu();
	}

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<title>SAJ Art Commissions</title>
	<link rel="icon" href="/saj/logo.png" />
	<meta
		name="description"
		content="Bring your characters to life with high-quality, custom illustrations. Specializing in character design and expressive poses."
	/>

	<!-- Open Graph / Facebook -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://sajportfolio.com/" />
	<meta property="og:title" content="Art Commissions" />
	<meta
		property="og:description"
		content="Bring your characters to life with high-quality, custom illustrations. Specializing in character design and expressive poses."
	/>
	<meta property="og:image" content="https://sajportfolio.com/meta.webp" />

	<!-- Twitter -->
	<meta property="twitter:card" content="summary_large_image" />
	<meta property="twitter:url" content="https://sajportfolio.com/" />
	<meta property="twitter:title" content="Art Commissions" />
	<meta
		property="twitter:description"
		content="Bring your characters to life with high-quality, custom illustrations. Specializing in character design and expressive poses."
	/>
	<meta property="twitter:image" content="https://sajportfolio.com/meta.webp" />
</svelte:head>
{#snippet pill(short: boolean)}
	<a href="/#order" onclick={closeMenu} class="pill" title="How to order">
		<span class="pill-dot" class:open={commissionsOpen}></span>
		{#if short}
			{commissionsOpen ? 'OPEN' : 'CLOSED'}
		{:else}
			Commissions {commissionsOpen ? 'open' : 'closed'}
		{/if}
	</a>
{/snippet}

<div class="site">
	<header class="site-header" style="view-transition-name: header;">
		<div class="header-row">
			<a href="/" onclick={closeMenu} class="brand">
				<span class="brand-logo">
					<img src="/saj/logo.png" alt="" width="44" height="43" />
				</span>
				<span class="brand-name">SAJ</span>
			</a>

			<div class="mobile-pill">{@render pill(true)}</div>

			<nav class="desktop-nav" aria-label="Main">
				{#each NAV as item (item.label)}
					<a
						href={item.href}
						class="nav-link"
						class:active={isActive(item.path)}
						aria-current={isActive(item.path) ? 'page' : undefined}>{item.label}</a
					>
				{/each}
				{@render pill(false)}
				{#if isLoggedIn}
					<span class="divider"></span>
					<a href="/admin" class="admin-link">Admin</a>
					<a href="/admin/commissions" class="admin-link">Commissions</a>
					<a href="/admin/works" class="admin-link">Works</a>
					<button class="admin-link" onclick={handleLogout}>Logout</button>
				{/if}
			</nav>

			<button
				class="menu-button"
				onclick={() => (isMenuOpen = !isMenuOpen)}
				aria-label="Toggle menu"
				aria-expanded={isMenuOpen}
				aria-controls="mobile-nav"
			>
				<span class:top={isMenuOpen}></span>
				<span class:mid={isMenuOpen}></span>
				<span class:bottom={isMenuOpen}></span>
			</button>
		</div>

		{#if isMenuOpen}
			<nav id="mobile-nav" class="mobile-nav" aria-label="Main">
				{#each NAV as item (item.label)}
					<a
						href={item.href}
						class="nav-link"
						class:active={isActive(item.path)}
						onclick={closeMenu}>{item.label}</a
					>
				{/each}
				{#if isLoggedIn}
					<hr />
					<a href="/admin" class="admin-link" onclick={closeMenu}>Admin</a>
					<a href="/admin/commissions" class="admin-link" onclick={closeMenu}>Admin commissions</a>
					<a href="/admin/works" class="admin-link" onclick={closeMenu}>Admin works</a>
					<button class="admin-link text-left" onclick={handleLogout}>Logout</button>
				{/if}
			</nav>
		{/if}
	</header>

	<main class="site-main">
		{@render children()}
	</main>

	<footer class="site-footer" style="view-transition-name: footer;">
		<div class="container mx-auto p-8">
			<!-- Social Media Links -->
			<div class="flex justify-center gap-6 mb-6">
				<a
					href={siteConfig.socials.instagram}
					target="_blank"
					rel="noopener noreferrer"
					class="hover:text-[var(--saj-red)] transition-colors"
					aria-label="Instagram"
				>
					<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
						<path
							d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
						></path>
					</svg>
				</a>

				<!-- Ko-fi -->
				<a
					href={siteConfig.socials.kofi}
					target="_blank"
					rel="noopener noreferrer"
					class="hover:text-[var(--saj-red)] transition-colors"
					aria-label="Ko-fi"
				>
					<svg
						class="w-6 h-6"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					>
						<path d="M17 8h1a4 4 0 1 1 0 8h-1" />
						<path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
						<line x1="6" x2="6" y1="2" y2="4" />
						<line x1="10" x2="10" y1="2" y2="4" />
						<line x1="14" x2="14" y1="2" y2="4" />
					</svg>
				</a>
			</div>

			<!-- Creator Credit -->
			<div class="flex justify-center items-center text-xs opacity-60">
				<p class="flex items-center gap-1">
					<a
						href={siteConfig.creator.github}
						target="_blank"
						rel="noopener noreferrer"
						class="inline-flex items-center hover:text-[var(--saj-red)] transition-colors"
						aria-label="github"
					>
						website created by
						<svg class="ml-2 w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
							<path
								d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
							></path>
						</svg>
					</a>
				</p>
			</div>
		</div>
	</footer>
</div>

<style>
	.site {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		overflow-x: clip;
	}

	.site-header {
		position: sticky;
		top: 0;
		z-index: 50;
		background: var(--saj-dark);
		color: var(--saj-light);
	}

	.header-row {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.75rem 1.25rem;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		font-size: 1.6rem;
		letter-spacing: 0.04em;
	}

	.brand-logo {
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		border-radius: 9999px;
		background: var(--saj-light);
		overflow: hidden;
		flex-shrink: 0;
	}

	.brand-logo img {
		width: 78%;
		height: auto;
		image-rendering: pixelated;
	}

	.desktop-nav {
		display: none;
		align-items: center;
		gap: 2rem;
		margin-left: auto;
	}

	/* The full nav plus the open/closed pill needs about 960px; narrower
	   screens (phones and upright tablets) get the hamburger menu. */
	@media (min-width: 960px) {
		.desktop-nav {
			display: flex;
		}
		.header-row {
			padding: 0.75rem 2rem;
		}
	}

	.nav-link {
		font-size: 1.35rem;
		color: var(--saj-light);
		transition: color 150ms;
	}

	.nav-link:hover,
	.nav-link.active {
		color: var(--saj-red);
	}

	.pill {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.8rem;
		border-radius: 9999px;
		background: rgb(243 243 243 / 0.1);
		color: var(--saj-light);
		font-size: 0.85rem;
		white-space: nowrap;
	}

	.pill:hover {
		background: rgb(243 243 243 / 0.18);
	}

	.pill-dot {
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 9999px;
		background: var(--saj-red);
	}

	.pill-dot.open {
		background: var(--saj-green);
	}

	.divider {
		width: 1px;
		height: 1.5rem;
		background: rgb(243 243 243 / 0.3);
	}

	.admin-link {
		color: var(--saj-green);
		font-size: 1rem;
	}

	.admin-link:hover {
		text-decoration: underline;
	}

	.menu-button {
		margin-left: auto;
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 0.5rem;
	}

	.menu-button span {
		display: block;
		width: 1.6rem;
		height: 2px;
		background: var(--saj-light);
		transition:
			transform 200ms,
			opacity 200ms;
	}

	.menu-button span.top {
		transform: translateY(8px) rotate(45deg);
	}
	.menu-button span.mid {
		opacity: 0;
	}
	.menu-button span.bottom {
		transform: translateY(-8px) rotate(-45deg);
	}

	.mobile-nav {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		padding: 0.5rem 1.25rem 1.25rem;
		border-top: 1px solid rgb(243 243 243 / 0.15);
	}

	.mobile-nav hr {
		border-color: rgb(243 243 243 / 0.15);
	}

	.site-main {
		position: relative;
		flex: 1;
	}

	.site-footer {
		background: var(--saj-dark);
		color: rgb(243 243 243 / 0.7);
	}

	@media (min-width: 960px) {
		.mobile-pill,
		.menu-button,
		.mobile-nav {
			display: none;
		}
	}
</style>
