import type { EmbedPart } from "#types/embed.js";
import { imagePart, thumbnailPart } from "./media.js";
import { colorPart, timestampPart } from "./style.js";
import { authorPart, descriptionPart, footerPart, titlePart, urlPart } from "./text.js";

export const embedPartKeys = [
    "title",
    "description",
    "url",
    "color",
    "author",
    "footer",
    "image",
    "thumbnail",
    "timestamp",
] as const;

export type EmbedPartKey = (typeof embedPartKeys)[number];

export const embedParts = {
    title: titlePart,
    description: descriptionPart,
    url: urlPart,
    color: colorPart,
    author: authorPart,
    footer: footerPart,
    image: imagePart,
    thumbnail: thumbnailPart,
    timestamp: timestampPart,
} satisfies Record<EmbedPartKey, EmbedPart>;
