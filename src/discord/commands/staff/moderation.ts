import { createCommand } from "#base";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "moderação",
    description: "Abra o painel de moderação do servidor",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: ["ModerateMembers"],
    async run(interaction) {
        const { guild } = interaction;

        await interaction.reply(menus.moderation.main(guild.name));
    },
});
