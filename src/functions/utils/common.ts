import type { z } from "zod";

interface Failure {
    success: false;
    error: string;
}

export type Result<Data extends object = object> = ({ success: true } & Data) | Failure;

export const succeed = { success: true } as const;

export function fail(error: string): Failure {
    return { success: false, error };
}

export function parseInput<Schema extends z.ZodType>(
    schema: Schema,
    input: unknown,
): Result<{ data: z.output<Schema> }> {
    const result = schema.safeParse(input);
    if (!result.success) {
        return fail(result.error.issues.map(issue => `- ${issue.message}`).join("\n"));
    }

    return { success: true, data: result.data };
}

export function shuffle<T>(items: readonly T[]): T[] {
    return items.toSorted(() => Math.random() - 0.5);
}

export function pickRandom<T>(items: readonly T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
}

function createCooldown(duration: number) {
    const activeKeys = new Set<string>();

    return {
        claim(key: string): boolean {
            if (activeKeys.has(key)) {
                return false;
            }

            activeKeys.add(key);
            setTimeout(() => activeKeys.delete(key), duration).unref();

            return true;
        },
    };
}

export const cooldown = {
    create: createCooldown,
};
