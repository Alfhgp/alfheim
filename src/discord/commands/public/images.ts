import { createCommand } from "#base";
import { discord, icon, res } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandOptionType, ApplicationCommandType } from "discord.js";

createCommand({
    name: "imagens",
    description: "Veja o avatar e os banners de um usuário",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "usuário",
            description: "Usuário que você quer ver",
            type: ApplicationCommandOptionType.User,
        },
    ],
    async run(interaction) {
        const { guild, options } = interaction;

        const target = options.getUser("usuário") ?? interaction.user;

        await interaction.deferReply();

        const { user, member } = await discord.fetchGuildUser(guild, target.id, true);
        if (!user) {
            await interaction.editReply(res.danger(`${icon.danger} Não encontrei esse usuário.`));
            return;
        }

        await interaction.editReply(menus.images({ user, member, ownerId: interaction.user.id, kind: "avatar" }));
    },
});
