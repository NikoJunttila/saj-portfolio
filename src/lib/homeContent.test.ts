import { expect, test, vi } from 'vitest';

vi.mock('$lib/pocketbase', () => ({
	pb: { files: { getURL: (_record: unknown, filename: string) => 'URL:' + filename } }
}));

import { mergeHomeContent, splitParagraphs } from './homeContent';

test('defaults render with no records', () => {
	const c = mergeHomeContent([]);
	expect(c.hero.image).toBe('/saj/comm-sheet.png');
	expect(c.order.title).toBe('Ready to order?');
	expect(c.order_email.cta).toBe('saj737.pixel@gmail.com');
	expect(c.instructions.text).toContain('help with working out the details <3');
});

test('records override only non-empty fields', () => {
	const c = mergeHomeContent([
		{ slot: 'instructions', title: '', text: 'New text', cta: '', image: '' },
		{ slot: 'hero', title: 'Art Commissions', text: '', cta: '', image: 'x.png' }
	] as any);
	expect(c.instructions.title).toBe('Instructions');
	expect(c.instructions.text).toBe('New text');
	expect(c.hero.image).toBe('URL:x.png');
});

test('old slot records are ignored', () => {
	const c = mergeHomeContent([{ slot: 'offer', title: 'What I Offer' }] as any);
	expect(c.offer).toBeUndefined();
	expect(Object.keys(c)).toHaveLength(10);
});

test('splitParagraphs handles CRLF and extra blank lines', () => {
	expect(splitParagraphs('a\r\n\r\n\r\nb\n\n  \nc\n')).toEqual(['a', 'b', 'c']);
	expect(splitParagraphs('one\nstill one')).toEqual(['one\nstill one']);
	expect(splitParagraphs('')).toEqual([]);
});
