import { createResponder } from "#base";
import { embedBuilder } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { z } from "zod";

const { positionSchema } = embedBuilder;

createResponder({
    customId: "/embed/view",
    types: [ResponderType.StringSelect],
    cache: "cached",
    async run(interaction) {
        const [index] = interaction.values;

        emitResponder(`/embed/main/${index}`, interaction);
    },
});

createResponder({
    customId: "/embed/main/:index",
    types: [ResponderType.Button, ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({ index: positionSchema }).parse,
    async run(interaction, { index }) {
        const { message } = interaction;

        await interaction.update(
            menus.embed.main({
                embeds: embedBuilder.read(message),
                index,
            }),
        );
    },
});

createResponder({
    customId: "/embed/part/:index",
    types: [ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({ index: positionSchema }).parse,
    async run(interaction, { index }) {
        const { message, values } = interaction;

        const part = z.enum(embedBuilder.partKeys).parse(values[0]);

        await interaction.update(
            menus.embed.main({
                embeds: embedBuilder.read(message),
                index,
                part,
            }),
        );
    },
});

createResponder({
    customId: "/embed/fields/:index",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({ index: positionSchema }).parse,
    async run(interaction, { index }) {
        const { message } = interaction;

        await interaction.update(
            menus.embed.fields({
                embeds: embedBuilder.read(message),
                index,
            }),
        );
    },
});

createResponder({
    customId: "/embed/fields/:index/select",
    types: [ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({ index: positionSchema }).parse,
    async run(interaction, { index }) {
        const { message, values } = interaction;

        const position = Number(values[0]);

        await interaction.update(
            menus.embed.fields({
                embeds: embedBuilder.read(message),
                index,
                position,
            }),
        );
    },
});
