import { describe, expect, it, vi } from 'vitest';

vi.mock('./pocketbase', () => ({ pb: {} }));

import { MIGRATIONS, missingFields } from './migrations';

describe('missingFields', () => {
	const wanted = [
		{ name: 'category', type: 'select' },
		{ name: 'year', type: 'number' }
	];

	it('returns every wanted field for a collection that has none', () => {
		expect(missingFields([{ name: 'id' }, { name: 'image' }], wanted)).toEqual(wanted);
	});

	it('skips fields that already exist', () => {
		expect(missingFields([{ name: 'year' }], wanted)).toEqual([wanted[0]]);
	});

	it('returns nothing once all exist, so a second run changes nothing', () => {
		expect(missingFields([{ name: 'category' }, { name: 'year' }], wanted)).toEqual([]);
	});
});

describe('MIGRATIONS', () => {
	it('gives works the category values the portfolio filters on', () => {
		const category = MIGRATIONS[0].fields.find((f) => f.name === 'category');
		expect(category?.values).toEqual(['illustrations', 'game_assets']);
	});
});
