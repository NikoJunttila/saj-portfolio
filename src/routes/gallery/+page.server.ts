import { redirect } from '@sveltejs/kit';

// Old URL kept alive for existing links.
export function load() {
	redirect(308, '/portfolio');
}
