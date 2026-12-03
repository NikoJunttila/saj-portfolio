import { pb } from '$lib/pocketbase';
import type { RecordModel } from 'pocketbase';
import { siteConfig } from '$lib/config';

// Content slots of the commission landing page, stored in the PocketBase
// `home_content` collection (one record per slot, matched by the unique
// `slot` field). Missing records, empty fields, or a failed fetch fall back
// to HOME_DEFAULTS below. Records for slots not listed here (left over from
// the old home page) are ignored.
//
// The collection is created and seeded from /admin/frontpage via
// setupHomeCollection(). If that ever fails, create it manually in the
// PocketBase admin UI (https://pocket.junttila.dev/_/) with fields:
// slot (text, required, unique index), title (text), text (text), cta (text),
// image (file, single, 20MB, png/jpeg/webp/gif) and API rules:
// list/view = public (""), create/update/delete = superuser only (null).

export const HOME_COLLECTION = 'home_content';

export type SlotField = 'title' | 'text' | 'cta' | 'image';

export interface SlotContent {
	title?: string;
	text?: string;
	cta?: string;
	image?: string;
}

export interface SlotDefinition {
	key: string;
	label: string;
	fields: SlotField[];
	textarea?: boolean;
}

export const HOME_SLOTS: SlotDefinition[] = [
	{ key: 'hero', label: 'Commission sheet (top of the page)', fields: ['image'] },
	{ key: 'info', label: '"Commission info" heading', fields: ['title'] },
	{
		key: 'instructions',
		label: 'Instructions (leave an empty line between paragraphs)',
		fields: ['title', 'text'],
		textarea: true
	},
	{ key: 'info_left', label: 'Image left of the instructions', fields: ['image'] },
	{ key: 'info_right', label: 'Image right of the instructions', fields: ['image'] },
	{ key: 'order', label: '"Ready to order?" heading', fields: ['title'] },
	{ key: 'order_kofi', label: 'Ko-fi line and link', fields: ['text', 'cta'] },
	{ key: 'order_instagram', label: 'Instagram line and link', fields: ['text', 'cta'] },
	{ key: 'order_email', label: 'Email line and address', fields: ['text', 'cta'] },
	{ key: 'background', label: 'Blurred image behind the commission sheet', fields: ['image'] }
];

const INSTRUCTIONS = [
	"Please provide clear reference images or a detailed description of the character you'd like me to illustrate!",
	'Let me know if you have a specific pose, facial expression or overall mood in mind. Feel free to include example images of said things.',
	"If you decide to add a complex background, please describe the setting or environment you'd like. Include any visual references or specific elements you'd like to be added.",
	"Don't worry if you don't have everything figured out! I'm happy to discuss your ideas and help with working out the details <3"
].join('\n\n');

export const HOME_DEFAULTS: Record<string, SlotContent> = {
	hero: { image: '/saj/comm-sheet.png' },
	info: { title: 'Commission info' },
	instructions: { title: 'Instructions', text: INSTRUCTIONS },
	info_left: { image: '/saj/info-left.png' },
	info_right: { image: '/saj/info-right.png' },
	order: { title: 'Ready to order?' },
	order_kofi: { text: 'Request a piece directly on my Ko-fi', cta: siteConfig.socials.kofi },
	order_instagram: {
		text: 'contact me through Instagram DM',
		cta: siteConfig.socials.instagram
	},
	order_email: { text: 'Business inquiries:', cta: 'saj737.pixel@gmail.com' },
	background: { image: '/saj/background.png' }
};

export function mergeHomeContent(records: RecordModel[]): Record<string, SlotContent> {
	const content: Record<string, SlotContent> = {};
	for (const [key, defaults] of Object.entries(HOME_DEFAULTS)) {
		content[key] = { ...defaults };
	}
	for (const record of records) {
		const slot = content[record.slot];
		if (!slot) continue;
		if (record.title) slot.title = record.title;
		if (record.text) slot.text = record.text;
		if (record.cta) slot.cta = record.cta;
		if (record.image) slot.image = pb.files.getURL(record, record.image);
	}
	return content;
}

// A blank line starts a new paragraph; single line breaks stay inside one.
export function splitParagraphs(text: string): string[] {
	return text
		.replace(/\r\n/g, '\n')
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.trim())
		.filter(Boolean);
}

// One-time setup, callable from /admin/frontpage while logged in as a
// superuser: creates the collection and seeds default texts (images are not
// seeded — the static files in /static remain the fallback).
export async function setupHomeCollection() {
	await pb.collections.create({
		name: HOME_COLLECTION,
		type: 'base',
		fields: [
			{ name: 'slot', type: 'text', required: true },
			{ name: 'title', type: 'text' },
			{ name: 'text', type: 'text' },
			{ name: 'cta', type: 'text' },
			{
				name: 'image',
				type: 'file',
				maxSelect: 1,
				maxSize: 20971520,
				mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
			}
		],
		indexes: ['CREATE UNIQUE INDEX `idx_home_content_slot` ON `home_content` (`slot`)'],
		listRule: '',
		viewRule: '',
		createRule: null,
		updateRule: null,
		deleteRule: null
	});

	await Promise.all(
		HOME_SLOTS.map(({ key, fields }) => {
			const defaults = HOME_DEFAULTS[key];
			return pb.collection(HOME_COLLECTION).create(
				{
					slot: key,
					...(fields.includes('title') && { title: defaults.title }),
					...(fields.includes('text') && { text: defaults.text }),
					...(fields.includes('cta') && { cta: defaults.cta })
				},
				{ requestKey: null }
			);
		})
	);
}
