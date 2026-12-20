import { createResponder } from "#base";
import { greetings } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";

createResponder({
    customId: "/settings/main",
    types: [ResponderType.Button],
    cache: "cached",
    async run(interaction) {
        const { guild } = interaction;

        await interaction.update(menus.settings.main(guild.name));
    },
});

createResponder({
    customId: "/settings/greetings",
    types: [ResponderType.Button, ResponderType.ChannelSelect, ResponderType.ModalComponent],
    cache: "cached",
    async run(interaction) {
        const { guild } = interaction;

        await interaction.deferUpdate();

        const settings = await greetings.fetchAll(guild.id);

        await interaction.editReply(menus.settings.greetings(settings));
    },
});
