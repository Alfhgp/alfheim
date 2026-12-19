import { fail, type Result } from "../utils/common.js";
import { findTotalLimitError, hasVisibleContent } from "./state.js";
import type { APIEmbed } from "discord.js";
import type { z } from "zod";

export interface EmbedEditor {
    isAvailable?(embed: APIEmbed): boolean;
    schema(embed: APIEmbed): z.ZodType<Partial<APIEmbed>>;
}

type UpdateResult = Result<{ embeds: APIEmbed[] }>;

interface UpdateEmbedOptions {
    embeds: APIEmbed[];
    index: number;
    editor: EmbedEditor;
    values?: unknown;
}

export function updateEmbed({ embeds, index, editor, values }: UpdateEmbedOptions): UpdateResult {
    const embed = embeds.at(index);
    if (!embed || editor.isAvailable?.(embed) === false) {
        return fail("Esta ação não está mais disponível para esta embed.");
    }

    const result = editor.schema(embed).safeParse(values);
    if (!result.success) {
        return fail(result.error.issues.map(issue => `- ${issue.message}`).join("\n"));
    }

    const updated = { ...embed, ...result.data };
    if (!hasVisibleContent(updated)) {
        return fail(
            "A embed não pode ficar vazia: mantenha título, descrição, autor, footer, imagem, thumbnail ou um field.",
        );
    }

    const updatedEmbeds = embeds.with(index, updated);

    const totalLimitError = findTotalLimitError(updatedEmbeds);
    if (totalLimitError) {
        return fail(totalLimitError);
    }

    return { success: true, embeds: updatedEmbeds };
}
