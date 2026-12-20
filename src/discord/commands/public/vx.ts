import { createCommand } from "#base";
import { icon, previews, res } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandOptionType, ApplicationCommandType } from "discord.js";

createCommand({
    name: "vx",
    description: "Mostre a prévia de um post do Reddit, X, TikTok e Instagram",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "link",
            description: "Link do post",
            type: ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async run(interaction) {
        const { options } = interaction;

        const link = options.getString("link", true);

        const result = previews.parse(link);
        if (!result.success) {
            await interaction.reply(res.danger(`${icon.danger} ${result.error}`));
            return;
        }

        const { url, platform } = result;

        await interaction.deferReply();

        const preview = await previews.create(url, platform);

        await interaction.editReply(menus.preview(preview));
    },
});
