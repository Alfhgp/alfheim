import type { AfkStatus } from "#database";
import { icon } from "#functions";
import { brBuilder, createContainer, Separator } from "@magicyan/discord";
import { type MessageReplyOptions, time, userMention } from "discord.js";

export function afkNoticeMenu<R>(statuses: AfkStatus[]): R {
    const container = createContainer(
        constants.colors.warning,
        statuses.flatMap(({ userId, reason, since }, position) => [
            position > 0 && Separator.Default,
            brBuilder(`${icon.sleeping} ${userMention(userId)} ficou AFK ${time(since, "R")}`, `> ${reason}`),
        ]),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [], repliedUser: false },
    } satisfies MessageReplyOptions as R;
}
