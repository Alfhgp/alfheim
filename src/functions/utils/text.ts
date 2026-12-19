export interface Noun {
    one: string;
    other: string;
}

const medals = ["🥇", "🥈", "🥉"];

const linkPattern = /https?:\/\/|www\.|\b[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\/\S*/i;

function formatCount(count: number, { one, other }: Noun): string {
    return `${count} ${count === 1 ? one : other}`;
}

function formatPosition(position: number): string {
    return medals.at(position - 1) ?? `\`${position}º\``;
}

function containsLink(content: string): boolean {
    return linkPattern.test(content);
}

export const text = {
    formatCount,
    formatPosition,
    containsLink,
};
