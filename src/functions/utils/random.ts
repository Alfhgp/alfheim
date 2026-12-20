function shuffle<T>(items: readonly T[]): T[] {
    return items.toSorted(() => Math.random() - 0.5);
}

function pick<T>(items: readonly T[]): T | undefined {
    return items[Math.floor(Math.random() * items.length)];
}

export const random = {
    shuffle,
    pick,
};
