import type { Result } from "#types/result.js";
import { fail } from "./result.js";
import { z } from "zod";

function parse<Schema extends z.ZodType>(schema: Schema, input: unknown): Result<{ data: z.output<Schema> }> {
    const result = schema.safeParse(input);
    if (!result.success) {
        return fail(result.error.issues.map(issue => `- ${issue.message}`).join("\n"));
    }

    return { success: true, data: result.data };
}

function requiredText(name: string, limit: number) {
    return z
        .string()
        .trim()
        .min(1, `${name}: preencha este campo`)
        .max(limit, `${name}: máximo de ${limit} caracteres`);
}

function emptyAsUndefined(schema: z.ZodType<string, string>) {
    return z
        .string()
        .trim()
        .pipe(z.union([z.literal(""), schema]))
        .transform(value => value || undefined);
}

function optionalText(name: string, limit: number) {
    return emptyAsUndefined(requiredText(name, limit));
}

function optionalURL(name: string) {
    return emptyAsUndefined(
        z.url({
            protocol: /^https?$/,
            error: `${name}: informe um link válido começando com http:// ou https://`,
        }),
    );
}

export const schemas = {
    parse,
    index: z.coerce.number().int().min(0),
    requiredText,
    optionalText,
    optionalURL,
};
