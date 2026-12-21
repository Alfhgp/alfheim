import { type RankingGame, rankings } from "#functions";
import { createRow } from "@magicyan/discord";
import { StringSelectMenuBuilder } from "discord.js";

export function createGameSelect(ownerId: string, selected?: RankingGame) {
    return createRow(
        new StringSelectMenuBuilder({
            customId: `/ranking/${ownerId}`,
            placeholder: "Escolha um ranking",
            options: rankings.games.map(game => {
                const { label, description, emoji } = rankings.boards[game];

                return {
                    value: game,
                    label,
                    description,
                    emoji,
                    default: game === selected,
                };
            }),
        }),
    );
}
