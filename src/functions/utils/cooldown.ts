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
