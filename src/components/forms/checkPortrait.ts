'use server';

import { inspectPortrait, portraitError } from './portrait.server';

export async function checkPortrait(file: File): Promise<string | null> {
    const result = await inspectPortrait(file);
    return result.status === 'ok' ? null : portraitError(result.status);
}
