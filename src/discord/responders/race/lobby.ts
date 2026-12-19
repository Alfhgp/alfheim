import { createResponder } from "#base";
import { raceGame } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { z } from "zod";

createResponder({
    customId: "/race/join/:position",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({
        position: z.coerce.number().int().min(0),
    }).parse,
    async run(interaction, { position }) {
        const { channelId, message, user } = interaction;

        const race = raceGame.findLobby(channelId, message.id);
        if (!race) {
            await interaction.deferUpdate();
            return;
        }

        const isJoined = raceGame.join(race, user, position);

        await interaction.update(menus.race.lobby(race));

        if (isJoined && raceGame.isFull(race)) {
            race.settle("start");
        }
    },
});

createResponder({
    customId: "/race/lobby/:action",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({
        action: z.enum(["leave", "start", "cancel"]),
    }).parse,
    async run(interaction, { action }) {
        const { channelId, message, user } = interaction;

        const race = raceGame.findLobby(channelId, message.id);
        if (!race) {
            await interaction.deferUpdate();
            return;
        }

        if (action === "leave") {
            raceGame.leave(race, user.id);

            await interaction.update(menus.race.lobby(race));
            return;
        }

        await interaction.deferUpdate();

        if (user.id !== race.hostId) return;

        if (action === "cancel" || raceGame.hasEnoughRunners(race)) {
            race.settle(action);
        }
    },
});
