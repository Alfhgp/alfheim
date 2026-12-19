import { toMs } from "@magicyan/discord";

export interface Noun {
    one: string;
    other: string;
}

type DurationUnits = { symbol: string; milliseconds: number; noun: Noun }[];

const durationUnits = [
    { symbol: "d", milliseconds: toMs.days(1), noun: { one: "dia", other: "dias" } },
    { symbol: "h", milliseconds: toMs.hours(1), noun: { one: "hora", other: "horas" } },
    { symbol: "m", milliseconds: toMs.minutes(1), noun: { one: "minuto", other: "minutos" } },
] as const satisfies DurationUnits;

const durationPattern = /^(?:\d+[dhm])+$/;
const durationPartPattern = /(\d+)([dhm])/g;

const medals = ["🥇", "🥈", "🥉"];

const linkPattern = /https?:\/\/|www\.|\b[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\/\S*/i;

const numberFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });
const listFormat = new Intl.ListFormat("pt-BR", { type: "conjunction" });

function formatNumber(value: number): string {
    return numberFormat.format(value);
}

function formatCount(count: number, { one, other }: Noun): string {
    return `${formatNumber(count)} ${count === 1 ? one : other}`;
}

function formatPosition(position: number): string {
    return medals.at(position - 1) ?? `\`${position}º\``;
}

function formatList(items: string[]): string {
    return listFormat.format(items);
}

function formatDuration(milliseconds: number): string {
    let remaining = milliseconds;

    const parts = durationUnits.flatMap(unit => {
        const amount = Math.floor(remaining / unit.milliseconds);
        remaining -= amount * unit.milliseconds;

        return amount > 0 ? [formatCount(amount, unit.noun)] : [];
    });

    return parts.length > 0 ? listFormat.format(parts) : "menos de 1 minuto";
}

function parseDuration(input: string): number | null {
    const compact = input.toLowerCase().replaceAll(" ", "");
    if (!durationPattern.test(compact)) {
        return null;
    }

    const total = Array.from(compact.matchAll(durationPartPattern)).reduce((sum, [, amount, symbol]) => {
        const unit = durationUnits.find(unit => unit.symbol === symbol);

        return sum + Number(amount) * (unit?.milliseconds ?? 0);
    }, 0);

    return total > 0 ? total : null;
}

function containsLink(content: string): boolean {
    return linkPattern.test(content);
}

export const text = {
    formatNumber,
    formatCount,
    formatPosition,
    formatList,
    formatDuration,
    parseDuration,
    containsLink,
};
