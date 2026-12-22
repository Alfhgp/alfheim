import type { EmbedEditor } from "#types/embed.js";
import { schemas } from "../../utils/schemas.js";
import { createCheckbox, createLabel, createTextInput } from "@magicyan/discord";
import { type APIEmbedField, TextInputStyle } from "discord.js";
import { z } from "zod";

export const maxFields = 25;

const fieldSchema = z.object({
    name: schemas.requiredText("Nome do field", 256),
    value: schemas.requiredText("Valor do field", 1024),
    inline: z.boolean(),
});

export function fieldInputs(field?: APIEmbedField) {
    return [
        createLabel(
            "Nome",
            createTextInput({
                customId: "name",
                maxLength: 256,
                value: field?.name,
            }),
        ),
        createLabel(
            "Valor",
            createTextInput({
                customId: "value",
                maxLength: 1024,
                value: field?.value,
                style: TextInputStyle.Paragraph,
            }),
        ),
        createLabel(
            "Na mesma linha",
            "Exibe o field ao lado dos outros fields em linha",
            createCheckbox("inline", Boolean(field?.inline)),
        ),
    ];
}

export function fieldSaver(position: number): EmbedEditor {
    return {
        isAvailable: ({ fields = [] }) =>
            position < fields.length || (position === fields.length && position < maxFields),
        schema: ({ fields = [] }) =>
            fieldSchema.transform(field => ({
                fields: fields.toSpliced(position, 1, field),
            })),
    };
}

export function fieldRemover(position: number): EmbedEditor {
    return {
        isAvailable: ({ fields = [] }) => position < fields.length,
        schema: ({ fields = [] }) => z.unknown().transform(() => ({ fields: fields.toSpliced(position, 1) })),
    };
}
