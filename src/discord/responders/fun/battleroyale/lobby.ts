import { createResponder } from "#base";
import { battleRoyale } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/battleroyale/lobby/:action",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({
        action: z.enum(["join", "start", "cancel"]),
    }).parse,
    async run(interaction, { action }) {
        const { channelId, message, user } = interaction;

        const battle = battleRoyale.findLobby(channelId, message.id);
        if (!battle) {
            await interaction.deferUpdate();
            return;
        }

        if (action === "join") {
            battleRoyale.togglePlayer(battle, user);

            await interaction.update(menus.battleRoyale.lobby(battle));

            if (battleRoyale.isFull(battle)) {
                battle.settle("start");
            }

            return;
        }

        await interaction.deferUpdate();

        if (user.id !== battle.hostId) return;

        if (action === "cancel" || battleRoyale.hasEnoughPlayers(battle)) {
            battle.settle(action);
        }
    },
});
