import { icon, moderation, text } from "#functions";
import type { PunishmentNotice } from "#types/moderation.js";
import { brBuilder, createContainer } from "@magicyan/discord";
import type { MessageCreateOptions } from "discord.js";

export function moderationNoticeMenu<R>({ guildName, type, reason, duration }: PunishmentNotice): R {
    const { emoji, past } = moderation.punishmentInfo[type];

    const container = createContainer(
        constants.colors.danger,
        brBuilder(
            `## ${emoji} Você foi ${past} em ${guildName}`,
            `${icon.notes} **Motivo**: ${reason}`,
            duration && `${icon.clock} **Duração**: ${text.formatDuration(duration)}`,
        ),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
    } satisfies MessageCreateOptions as R;
}
