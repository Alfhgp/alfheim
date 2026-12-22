import type { PreviewLink } from "#types/previews.js";
import { hyperlink, type InteractionEditReplyOptions } from "discord.js";

export function previewMenu<R>({ platform, url }: PreviewLink): R {
    return {
        content: hyperlink(platform, url),
        allowedMentions: { parse: [] },
    } satisfies InteractionEditReplyOptions as R;
}
