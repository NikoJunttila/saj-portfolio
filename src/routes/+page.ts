import { pb } from '$lib/pocketbase';
import { HOME_COLLECTION } from '$lib/homeContent';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	try {
		const records = await pb.collection(HOME_COLLECTION).getFullList({
			requestKey: null,
			signal: AbortSignal.timeout(3000)
		});
		return { records };
	} catch {
		// PocketBase unreachable or collection missing — render the defaults
		return { records: [] };
	}
};
