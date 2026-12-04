import { expect, test } from 'vitest';
import {
	buildMenu,
	fallbackTags,
	groupWorks,
	isValidYear,
	parseSelection,
	planTagging,
	selectionFilter,
	selectionQuery
} from './portfolio';

const r = (
	id: string,
	category?: string,
	year?: number,
	group_id = '',
	created = '2025-11-27 18:53:27.920Z'
) => ({ id, category, year, group_id, created });

test('buildMenu: newest year first, empty sections omitted', () => {
	const menu = buildMenu([
		r('a', 'illustrations', 2026),
		r('b', 'illustrations', 2027),
		r('c', 'illustrations', 2026)
	]);
	expect(menu).toEqual([
		{ category: 'illustrations', label: 'Illustrations', years: [2027, 2026] }
	]);
	expect(buildMenu([])).toEqual([]);
});

test('buildMenu: no menu while any work is untagged, so nothing gets hidden', () => {
	expect(buildMenu([r('d')])).toEqual([]);
	expect(buildMenu([r('a', 'illustrations', 2026), r('d')])).toEqual([]);
	expect(buildMenu([r('a', 'illustrations', 2026), r('e', 'mecha', 2026)])).toEqual([]);
	expect(buildMenu([r('a', 'illustrations', 2026), r('f', 'game_assets', 0)])).toEqual([]);
});

test('isValidYear accepts only positive whole numbers', () => {
	expect(isValidYear(2026)).toBe(true);
	expect(isValidYear(null)).toBe(false);
	expect(isValidYear(0)).toBe(false);
	expect(isValidYear(2026.5)).toBe(false);
	expect(isValidYear('2026')).toBe(false);
});

test('planTagging keeps a hand-tagged group member over an untagged earlier one', () => {
	const plan = planTagging([
		r('early', undefined, undefined, 'g1', '2025-01-01 00:00:00.000Z'),
		r('tagged', 'game_assets', 2026, 'g1', '2025-06-01 00:00:00.000Z')
	]);
	expect(plan).toEqual([{ id: 'early', category: 'game_assets', year: 2026 }]);
});

const menu = [
	{ category: 'illustrations', label: 'Illustrations', years: [2027, 2026] },
	{ category: 'game_assets', label: 'Game assets', years: [2026] }
] as const;
const sel = (q: string) => parseSelection(new URLSearchParams(q), menu as any);

test('parseSelection defaults and bad input', () => {
	expect(parseSelection(new URLSearchParams(''), [])).toBeNull();
	expect(sel('')).toEqual({ category: 'illustrations', year: 2027 });
	expect(sel('category=game_assets')).toEqual({ category: 'game_assets', year: null });
	expect(sel('category=game_assets&year=2026')).toEqual({ category: 'game_assets', year: 2026 });
	expect(sel('category=mecha&year=abc')).toEqual({ category: 'illustrations', year: 2027 });
	expect(sel('category=game_assets&year=2027')).toEqual({ category: 'game_assets', year: 2026 });
	expect(sel('year=2026')).toEqual({ category: 'illustrations', year: 2026 });
	expect(sel('category=all')).toBeNull();
	expect(sel('category=all&year=2026')).toBeNull();
});

test('selectionFilter and selectionQuery', () => {
	expect(selectionFilter({ category: 'illustrations', year: 2026 })).toBe(
		'category = "illustrations" && year = 2026'
	);
	expect(selectionFilter({ category: 'game_assets', year: null })).toBe('category = "game_assets"');
	expect(selectionQuery({ category: 'illustrations', year: 2026 })).toBe(
		'category=illustrations&year=2026'
	);
	expect(selectionQuery({ category: 'game_assets', year: null })).toBe('category=game_assets');
	expect(selectionQuery(null)).toBe('category=all');
});

test('groupWorks keeps order and merges by group_id', () => {
	const g = groupWorks([
		r('a', undefined, undefined, 'g1'),
		r('b'),
		r('c', undefined, undefined, 'g1')
	]);
	expect(g.map((x) => [x.id, x.items.map((i) => i.id)])).toEqual([
		['g1', ['a', 'c']],
		['b', ['b']]
	]);
});

test('fallbackTags', () => {
	expect(fallbackTags(r('a'))).toEqual({ category: 'illustrations', year: 2025 });
	expect(fallbackTags(r('a', 'game_assets', 2024))).toEqual({
		category: 'game_assets',
		year: 2024
	});
	expect(fallbackTags(r('a', 'mecha', 0, '', '2026-01-01 00:10:00.000Z'))).toEqual({
		category: 'illustrations',
		year: 2026
	});
});

test('planTagging: only changes, groups made uniform from earliest member', () => {
	const plan = planTagging([
		r('done', 'illustrations', 2025),
		r('solo'),
		r('g-new', undefined, undefined, 'g1', '2026-02-01 00:00:00.000Z'),
		r('g-old', 'game_assets', 2025, 'g1', '2025-12-01 00:00:00.000Z')
	]);
	expect(plan).toEqual([
		{ id: 'solo', category: 'illustrations', year: 2025 },
		{ id: 'g-new', category: 'game_assets', year: 2025 }
	]);
});
