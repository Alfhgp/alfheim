import { createCommand } from "#base";
import { embedBuilder } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "embed",
    description: "Crie embeds de forma interativa",
    type: ApplicationCommandType.ChatInput,
    defaultMemberPermissions: ["ManageMessages"],
    async run(interaction) {
        await interaction.reply(
            menus.embed.main({
                embeds: [embedBuilder.createDefault()],
                index: 0,
            }),
        );
    },
});
