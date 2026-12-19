import { z } from "zod";

export function requiredText(name: string, limit: number) {
    return z
        .string()
        .trim()
        .min(1, `${name}: não pode ficar vazio`)
        .max(limit, `${name}: máximo de ${limit} caracteres`);
}

function emptyAsUndefined(schema: z.ZodType<string, string>) {
    return z
        .string()
        .trim()
        .pipe(z.union([z.literal(""), schema]))
        .transform(value => value || undefined);
}

export function optionalText(name: string, limit: number) {
    return emptyAsUndefined(requiredText(name, limit));
}

export function optionalURL(name: string) {
    return emptyAsUndefined(
        z.url({
            protocol: /^https?$/,
            error: `${name}: informe um link válido começando com http:// ou https://`,
        }),
    );
}
