import { createCommand } from "#base";
import { db } from "#database";
import { icon, res, text } from "#functions";
import { brBuilder } from "@magicyan/discord";
import { ApplicationCommandOptionType, ApplicationCommandType } from "discord.js";

createCommand({
    name: "afk",
    description: "Avise quem te mencionar que você está ausente",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "motivo",
            description: "Motivo da sua ausência",
            type: ApplicationCommandOptionType.String,
            required: true,
            maxLength: 200,
        },
    ],
    async run(interaction) {
        const { options, member } = interaction;

        const reason = options.getString("motivo", true);
        if (text.containsLink(reason)) {
            await interaction.reply(res.danger(`${icon.danger} O motivo só pode ter texto, sem links.`));
            return;
        }

        await interaction.deferReply();

        await db.members.setAfk(member, reason);

        await interaction.editReply(
            res
                .success(brBuilder(`### ${icon.sleeping} Você está AFK. Vou avisar quem te mencionar:`, `> ${reason}`))
                .public(),
        );
    },
});
