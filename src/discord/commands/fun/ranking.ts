import { createCommand } from "#base";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "ranking",
    description: "Veja os rankings globais dos jogos",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        const { user } = interaction;

        await interaction.reply(menus.ranking.home(user.id));
    },
});
