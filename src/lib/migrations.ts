// Database changes the code needs, kept here so they ship with the code
// instead of being clicked together in the PocketBase admin.
//
// PocketBase's own migration files run on the server, which this repo does
// not deploy. These run in the browser instead, from /admin, using the
// logged-in superuser. Each change only adds what is missing, so running
// them twice is harmless and nothing needs to remember what already ran.
//
// To change the database: add an entry to MIGRATIONS, deploy, then press
// "Update database" on the admin dashboard.

import { pb } from './pocketbase';
import { CATEGORIES } from './portfolio';

// A PocketBase field definition, e.g. { name: 'year', type: 'number' }.
export interface FieldSpec {
	name: string;
	type: string;
	[option: string]: unknown;
}

export interface Migration {
	description: string;
	collection: string;
	fields: FieldSpec[];
}

export const MIGRATIONS: Migration[] = [
	{
		description: 'Portfolio filter: category and year on works',
		collection: 'works',
		fields: [
			{ name: 'category', type: 'select', maxSelect: 1, values: CATEGORIES.map((c) => c.key) },
			{ name: 'year', type: 'number', onlyInt: true }
		]
	}
];

// The wanted fields the collection does not have yet. Existing fields are
// never touched, even if their options differ.
export function missingFields(existing: { name: string }[], wanted: FieldSpec[]): FieldSpec[] {
	const names = new Set(existing.map((f) => f.name));
	return wanted.filter((f) => !names.has(f.name));
}

export interface PendingMigration {
	migration: Migration;
	missing: FieldSpec[];
}

// Needs a superuser login: reading collection definitions is not public.
export async function pendingMigrations(): Promise<PendingMigration[]> {
	const pending: PendingMigration[] = [];
	for (const migration of MIGRATIONS) {
		const collection = await pb.collections.getOne(migration.collection, { requestKey: null });
		const missing = missingFields(collection.fields ?? [], migration.fields);
		if (missing.length > 0) pending.push({ migration, missing });
	}
	return pending;
}

// Applies everything pending and returns what was applied. The collection is
// re-read right before each update so no field added meanwhile is dropped.
export async function runMigrations(): Promise<PendingMigration[]> {
	const applied: PendingMigration[] = [];
	for (const migration of MIGRATIONS) {
		const collection = await pb.collections.getOne(migration.collection, { requestKey: null });
		const existing = collection.fields ?? [];
		const missing = missingFields(existing, migration.fields);
		if (missing.length === 0) continue;
		await pb.collections.update(collection.id, { fields: [...existing, ...missing] });
		applied.push({ migration, missing });
	}
	return applied;
}
