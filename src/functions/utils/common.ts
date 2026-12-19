interface Failure {
    success: false;
    error: string;
}

export type Result<Data extends object = object> = ({ success: true } & Data) | Failure;

export const succeed = { success: true } as const;

export function fail(error: string): Failure {
    return { success: false, error };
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
