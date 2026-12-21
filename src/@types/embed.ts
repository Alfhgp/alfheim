import type { IconInfo } from "#functions";
import type { APIEmbed, LabelBuilder } from "discord.js";
import type { z } from "zod";

export interface EmbedEditor {
    isAvailable?(embed: APIEmbed): boolean;
    schema(embed: APIEmbed): z.ZodType<Partial<APIEmbed>>;
}

export interface EmbedPart extends EmbedEditor {
    label: string;
    description: string;
    emoji: IconInfo;
    inputs(embed: APIEmbed): LabelBuilder[];
}

export interface ChannelOption {
    id: string;
    name: string;
    category: string | null;
}
