import type { IconInfo } from "../../../utils/emojis.js";
import type { EmbedEditor } from "../update.js";
import type { APIEmbed, LabelBuilder } from "discord.js";

export interface EmbedPart extends EmbedEditor {
    label: string;
    description: string;
    emoji: IconInfo;
    inputs(embed: APIEmbed): LabelBuilder[];
}
