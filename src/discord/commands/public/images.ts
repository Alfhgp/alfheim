import { createCommand } from "#base";
import { emitResponder } from "@constatic/base";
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
        const { options, user } = interaction;

        const target = options.getUser("usuário") ?? user;

        emitResponder(`/images/${user.id}/${target.id}/avatar`, interaction);
    },
});
