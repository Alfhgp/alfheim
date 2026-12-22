import { createResponder } from "#base";
import { rankings, schemas } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { z } from "zod";

const gameSchema = z.enum(rankings.games);

createResponder({
    customId: "/ranking/:ownerId/:game/:category/:page",
    types: [ResponderType.Button, ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({
        ownerId: z.string(),
        game: gameSchema,
        category: z.string(),
        page: schemas.index,
    }).parse,
    async run(interaction, { ownerId, game, category, page }) {
        const { user } = interaction;

        await interaction.deferUpdate();

        if (user.id !== ownerId) return;

        const view = await rankings.fetch(game, category, user);

        await interaction.editReply(menus.ranking.board(view, page));
    },
});

createResponder({
    customId: "/ranking/:ownerId/:game",
    types: [ResponderType.StringSelect],
    cache: "cached",
    async run(interaction, { ownerId, game }) {
        const [category] = interaction.values;

        emitResponder(`/ranking/${ownerId}/${game}/${category}/0`, interaction);
    },
});

createResponder({
    customId: "/ranking/:ownerId",
    types: [ResponderType.StringSelect],
    cache: "cached",
    async run(interaction, { ownerId }) {
        const game = gameSchema.parse(interaction.values[0]);
        const category = rankings.defaultCategory(game);

        emitResponder(`/ranking/${ownerId}/${game}/${category}/0`, interaction);
    },
});
