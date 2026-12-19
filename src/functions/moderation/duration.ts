import { type Noun, text } from "../utils/text.js";
import { toMs } from "@magicyan/discord";

const maxTimeout = toMs.days(28);

type Units = { symbol: string; milliseconds: number; noun: Noun }[];

const units = [
    { symbol: "d", milliseconds: toMs.days(1), noun: { one: "dia", other: "dias" } },
    { symbol: "h", milliseconds: toMs.hours(1), noun: { one: "hora", other: "horas" } },
    { symbol: "m", milliseconds: toMs.minutes(1), noun: { one: "minuto", other: "minutos" } },
] as const satisfies Units;

const durationPattern = /^(?:\d+[dhm])+$/;
const durationPartPattern = /(\d+)([dhm])/g;

function parseDuration(input: string): number | null {
    const compact = input.toLowerCase().replaceAll(" ", "");
    if (!durationPattern.test(compact)) {
        return null;
    }

    const total = Array.from(compact.matchAll(durationPartPattern)).reduce((sum, [, amount, symbol]) => {
        const unit = units.find(unit => unit.symbol === symbol);

        return sum + Number(amount) * (unit?.milliseconds ?? 0);
    }, 0);

    return total > 0 ? total : null;
}

const listFormat = new Intl.ListFormat("pt-BR", { type: "conjunction" });

export function formatDuration(milliseconds: number): string {
    let remaining = milliseconds;

    const parts = units.flatMap(unit => {
        const amount = Math.floor(remaining / unit.milliseconds);
        remaining -= amount * unit.milliseconds;

        return amount > 0 ? [text.formatCount(amount, unit.noun)] : [];
    });

    return parts.length > 0 ? listFormat.format(parts) : "menos de 1 minuto";
}

export const invalidDurationError = "Informe uma duração válida de até 28 dias, como `1h`, `30m` ou `1d12h`.";

export function parseTimeoutDuration(input: string): number | null {
    const duration = parseDuration(input);

    return duration && duration <= maxTimeout ? duration : null;
}
