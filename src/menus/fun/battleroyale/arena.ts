import { battleRoyale, icon, text } from "#functions";
import type { Battle } from "#types/games.js";
import { brBuilder, createContainer, limitText, Separator } from "@magicyan/discord";
import type { MessageCreateOptions } from "discord.js";

export function battleRoyaleArenaMenu<R>(battle: Battle): R {
    const visibleLog = battleRoyale.recentLog(battle);
    const alive = battleRoyale.alivePlayers(battle).size;
    const dead = battleRoyale.deadPlayers(battle).size;

    const container = createContainer(
        constants.colors.primary,
        visibleLog.length > 0
            ? limitText(brBuilder(visibleLog), 3500)
            : `${icon.spinning} Os jogadores estão entrando na arena...`,
        Separator.Default,
        `-# ${text.formatCount(alive, { one: "vivo", other: "vivos" })} - ${text.formatCount(dead, { one: "morto", other: "mortos" })}`,
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies MessageCreateOptions as R;
}
