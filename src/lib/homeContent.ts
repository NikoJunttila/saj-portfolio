import { pb } from '$lib/pocketbase';
import type { RecordModel } from 'pocketbase';

// Frontpage content slots stored in the PocketBase `home_content` collection
// (one record per slot, matched by the unique `slot` field). Missing records,
// empty fields, or a failed fetch fall back to HOME_DEFAULTS below, so the
// site renders the original hardcoded content when nothing is configured.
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
	{ key: 'hero', label: 'Hero section', fields: ['title', 'text', 'cta', 'image'] },
	{ key: 'offer', label: '"What I Offer" section', fields: ['title', 'text'], textarea: true },
	{ key: 'offer_card_1', label: 'Offer card 1', fields: ['title', 'text'] },
	{ key: 'offer_card_2', label: 'Offer card 2', fields: ['title', 'text'] },
	{ key: 'offer_card_3', label: 'Offer card 3', fields: ['title', 'text'] },
	{ key: 'style', label: '"My Style" section', fields: ['title', 'text', 'image'], textarea: true },
	{ key: 'style_bullet_1', label: 'Style bullet 1', fields: ['text'] },
	{ key: 'style_bullet_2', label: 'Style bullet 2', fields: ['text'] },
	{ key: 'style_bullet_3', label: 'Style bullet 3', fields: ['text'] },
	{
		key: 'sheet',
		label: '"Commission Sheet" section',
		fields: ['title', 'text', 'cta', 'image'],
		textarea: true
	},
	{
		key: 'sheet_badges',
		label: 'Commission sheet badges (one per line)',
		fields: ['text'],
		textarea: true
	},
	{
		key: 'terms',
		label: '"Process & Terms" section',
		fields: ['title', 'text', 'cta', 'image'],
		textarea: true
	}
];

export const HOME_DEFAULTS: Record<string, SlotContent> = {
	hero: {
		title: 'Art Commissions',
		text: 'Bring your characters to life with high-quality, custom illustrations.',
		cta: 'Commission Me',
		image: '/city_streets.webp'
	},
	offer: {
		title: 'What I Offer',
		text: "Custom character illustrations tailored to your vision — explore my style, browse the commission sheet, and reach out whenever you're ready."
	},
	offer_card_1: {
		title: 'Original Characters',
		text: 'Bring your OC to life exactly as you imagined'
	},
	offer_card_2: {
		title: 'Client-First Process',
		text: 'Revisions included, updates at every step'
	},
	offer_card_3: {
		title: 'Clear Pricing',
		text: 'No surprises — see exactly what you get'
	},
	style: {
		title: 'My Style',
		text: "I specialize in character design and illustration, focusing on expressive poses and vibrant colors. Whether you need a reference sheet, a full illustration, or a simple sketch, I'm here to help you visualize your ideas.",
		image: '/comm_ref.png'
	},
	style_bullet_1: { text: 'Expressive poses & dynamic compositions' },
	style_bullet_2: { text: 'Vibrant colors & polished rendering' },
	style_bullet_3: { text: 'Sketches, busts, full-body & ref sheets' },
	sheet: {
		title: 'Commission Sheet',
		text: "Take a look at everything I currently offer — from quick sketches to fully rendered illustrations. Each tier is clearly priced so you know exactly what you're getting before we even start.",
		cta: 'See Current Commissions →',
		image: '/comm_sheet.gif'
	},
	sheet_badges: {
		text: '✏️ Sketch\n🎨 Full Color\n👤 Bust / Half-body\n🖼️ Full Body\n✨ Extras & Add-ons'
	},
	terms: {
		title: 'Process & Terms',
		text: 'I work closely with each client from first message to final delivery. Payment is taken upfront, revisions are included, and I keep you in the loop at every stage. Please review my full terms before reaching out.',
		cta: 'Get in Touch',
		image: '/additional_info.webp'
	}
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

export function splitBadges(text: string): string[] {
	return text
		.split('\n')
		.map((line) => line.trim())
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
