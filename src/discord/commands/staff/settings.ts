import { createCommand } from "#base";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "configurações",
    description: "Abra o painel de configurações do servidor",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: ["ManageGuild"],
    async run(interaction) {
        const { guild } = interaction;

        await interaction.reply(menus.settings.main(guild.name));
    },
});
