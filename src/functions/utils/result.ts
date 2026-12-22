import type { Failure } from "#types/result.js";

export const succeed = { success: true } as const;

export function fail(error: string): Failure {
    return { success: false, error };
}
