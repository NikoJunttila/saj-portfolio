// Portfolio filtering and tagging rules. Pure logic: no PocketBase access
// here, so the page and the admin share one set of tested rules.

export type Category = 'illustrations' | 'game_assets';

export const CATEGORIES: { key: Category; label: string }[] = [
	{ key: 'illustrations', label: 'Illustrations' },
	{ key: 'game_assets', label: 'Game assets' }
];

export interface TagRow {
	id: string;
	category?: string;
	year?: number;
	group_id?: string;
	created: string;
}

export interface MenuSection {
	category: Category;
	label: string;
	years: number[];
}

// The URL value for "All": every work, no filter.
export const ALL = 'all';

// year null means every year of the category.
export interface Selection {
	category: Category;
	year: number | null;
}

export interface WorkGroup<T> {
	id: string;
	items: T[];
}

function isCategory(value: unknown): value is Category {
	return CATEGORIES.some((c) => c.key === value);
}

// A usable year: a positive whole number. Rejects the null a cleared number
// input produces and the 0 PocketBase stores for an empty number field.
export function isValidYear(value: unknown): value is number {
	return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isTagged(row: TagRow): boolean {
	return isCategory(row.category) && isValidYear(row.year);
}

// The dropdown's contents: only categories and years that have works, newest
// year first. Empty until every work is tagged: filtering while some are
// untagged would hide those works from every view.
export function buildMenu(rows: TagRow[]): MenuSection[] {
	if (!rows.every(isTagged)) return [];

	return CATEGORIES.map(({ key, label }) => {
		const years = new Set<number>();
		for (const row of rows) {
			if (row.category === key && isValidYear(row.year)) years.add(row.year);
		}
		return { category: key, label, years: [...years].sort((a, b) => b - a) };
	}).filter((section) => section.years.length > 0);
}

// Reads the selection from the URL. Anything missing or invalid falls back
// to something that has works, so a stale link never shows an empty grid.
// Returns null to show everything: when there is no menu (nothing tagged),
// or when "All" is chosen (?category=all).
export function parseSelection(params: URLSearchParams, menu: MenuSection[]): Selection | null {
	if (menu.length === 0) return null;

	const requested = params.get('category');
	if (requested === ALL) return null;
	const section = menu.find((s) => s.category === requested);
	const rawYear = params.get('year');

	if (!section) {
		const first = menu[0];
		const year = Number(rawYear);
		return {
			category: first.category,
			year: rawYear !== null && first.years.includes(year) ? year : first.years[0]
		};
	}

	if (rawYear === null) return { category: section.category, year: null };

	const year = Number(rawYear);
	return {
		category: section.category,
		year: section.years.includes(year) ? year : section.years[0]
	};
}

export function selectionQuery(sel: Selection | null): string {
	if (sel === null) return `category=${ALL}`;
	return sel.year === null
		? `category=${sel.category}`
		: `category=${sel.category}&year=${sel.year}`;
}

// PocketBase filter expression. Values come from the fixed category list and
// a checked integer, so nothing user-typed reaches the filter.
export function selectionFilter(sel: Selection): string {
	const category = `category = "${sel.category}"`;
	return sel.year === null ? category : `${category} && year = ${sel.year}`;
}

// Works sharing a group_id become one tile; order follows first appearance.
export function groupWorks<T extends { id: string; group_id?: string }>(
	works: T[]
): WorkGroup<T>[] {
	const groups: WorkGroup<T>[] = [];
	const byId = new Map<string, WorkGroup<T>>();

	for (const work of works) {
		if (!work.group_id) {
			groups.push({ id: work.id, items: [work] });
			continue;
		}
		const existing = byId.get(work.group_id);
		if (existing) {
			existing.items.push(work);
		} else {
			const group = { id: work.group_id, items: [work] };
			byId.set(work.group_id, group);
			groups.push(group);
		}
	}
	return groups;
}

// What an untagged work counts as: Illustrations, and the year it was
// uploaded. PocketBase dates look like "2025-11-27 18:53:27.920Z".
export function fallbackTags(row: TagRow): { category: Category; year: number } {
	return {
		category: isCategory(row.category) ? row.category : 'illustrations',
		year: isValidYear(row.year)
			? row.year
			: new Date(row.created.replace(' ', 'T')).getUTCFullYear()
	};
}

// The updates needed so every work has a category and year, and every group
// shares one pair. A group takes the tags of its earliest already-tagged
// member, so tags set by hand are never overwritten by a fallback; a group
// with no tagged member uses its earliest upload. Only rows that change.
export function planTagging(rows: TagRow[]): { id: string; category: Category; year: number }[] {
	const groupTags = new Map<string, { category: Category; year: number }>();
	const source = new Map<string, TagRow>();
	for (const row of rows) {
		if (!row.group_id) continue;
		const current = source.get(row.group_id);
		const better =
			!current ||
			(isTagged(row) && !isTagged(current)) ||
			(isTagged(row) === isTagged(current) && row.created < current.created);
		if (better) source.set(row.group_id, row);
	}
	for (const [groupId, row] of source) groupTags.set(groupId, fallbackTags(row));

	const updates = [];
	for (const row of rows) {
		const target = (row.group_id && groupTags.get(row.group_id)) || fallbackTags(row);
		if (row.category !== target.category || row.year !== target.year) {
			updates.push({ id: row.id, ...target });
		}
	}
	return updates;
}
