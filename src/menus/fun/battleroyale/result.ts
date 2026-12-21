import { battleRoyale, icon, text } from "#functions";
import type { Battle } from "#types/games.js";
import { brBuilder, createContainer, limitText, Separator } from "@magicyan/discord";
import { type MessageCreateOptions, userMention } from "discord.js";

export function battleRoyaleResultMenu<R>(battle: Battle): R {
    const winner = battleRoyale.alivePlayers(battle).first();

    const scoreboard = battle.players
        .sorted((a, b) => Number(b.isAlive) - Number(a.isAlive) || b.kills - a.kills)
        .map(
            player =>
                `${userMention(player.id)} - ${text.formatCount(player.kills, { one: "abate", other: "abates" })}`,
        );

    const title = winner
        ? `## ${icon.trophy} ${userMention(winner.id)} venceu o Battle Royale!`
        : `## ${icon.danger} Ninguém sobreviveu ao Battle Royale`;

    const container = createContainer(
        constants.colors.success,
        title,
        limitText(brBuilder(battleRoyale.recentLog(battle)), 2000),
        Separator.Default,
        brBuilder("### Placar", limitText(brBuilder(scoreboard), 1500)),
        `-# ${text.formatCount(battle.players.size, { one: "jogador participou", other: "jogadores participaram" })} desta partida`,
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies MessageCreateOptions as R;
}
