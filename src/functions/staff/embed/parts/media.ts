import type { EmbedPart } from "#types/embed.js";
import { icon, type IconInfo } from "../../../utils/emojis.js";
import { schemas } from "../../../utils/schemas.js";
import { createLabel, createTextInput } from "@magicyan/discord";
import { z } from "zod";

function mediaPart(key: "image" | "thumbnail", label: string, emoji: IconInfo): EmbedPart {
    return {
        label,
        description: `Link da ${label.toLowerCase()} exibida na embed`,
        emoji,
        inputs: embed => [
            createLabel(
                label,
                "Deixe vazio para remover",
                createTextInput({
                    customId: "url",
                    value: embed[key]?.url,
                    required: false,
                    placeholder: "https://",
                }),
            ),
        ],
        schema: () => z.object({ url: schemas.optionalURL(label) }).transform(({ url }) => ({ [key]: url && { url } })),
    };
}

export const imagePart = mediaPart("image", "Imagem", icon.image);

export const thumbnailPart = mediaPart("thumbnail", "Thumbnail", icon.thumbnail);
