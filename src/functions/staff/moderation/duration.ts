import { text } from "../../utils/text.js";
import { toMs } from "@magicyan/discord";

const maxTimeout = toMs.days(28);

export const invalidDurationError = "Informe uma duração válida de até 28 dias, como `1h`, `30m` ou `1d12h`.";

export function parseTimeoutDuration(input: string): number | null {
    const duration = text.parseDuration(input);

    return duration && duration <= maxTimeout ? duration : null;
}
