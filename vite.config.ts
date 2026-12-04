import { execSync } from 'node:child_process';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';

// Shown on the admin dashboard, so it is clear which commit a deployment runs.
function commit(): string {
	const sha = process.env.VERCEL_GIT_COMMIT_SHA;
	if (sha) return sha.slice(0, 7);
	try {
		return execSync('git rev-parse --short=7 HEAD').toString().trim();
	} catch {
		return 'unknown';
	}
}

export default defineConfig({
	define: {
		__APP_COMMIT__: JSON.stringify(commit()),
		__APP_BUILT__: JSON.stringify(new Date().toISOString())
	},
	plugins: [tailwindcss(), sveltekit()],
	test: { include: ['src/**/*.test.ts'], passWithNoTests: true }
});
