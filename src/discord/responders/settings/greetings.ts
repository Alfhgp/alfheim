import { createResponder } from "#base";
import { greetingKinds } from "#database";
import { greetings, icon, res } from "#functions";
import { emitResponder, ResponderType } from "@constatic/base";
import { createLabel, createModalFields, createTextInput } from "@magicyan/discord";
import { TextInputStyle } from "discord.js";
import { z } from "zod";

const parseKind = z.object({
    kind: z.enum(greetingKinds),
}).parse;

createResponder({
    customId: "/settings/greetings/:kind/toggle",
    types: [ResponderType.Button],
    cache: "cached",
    parse: parseKind,
    async run(interaction, { kind }) {
        const { guild, member } = interaction;

        if (!member.permissions.has("ManageGuild")) {
            await interaction.deferUpdate();
            return;
        }

        await greetings.toggle(guild.id, kind);

        emitResponder("/settings/greetings", interaction);
    },
});

createResponder({
    customId: "/settings/greetings/:kind/channel",
    types: [ResponderType.ChannelSelect],
    cache: "cached",
    parse: parseKind,
    async run(interaction, { kind }) {
        const { guild, member, values } = interaction;

        if (!member.permissions.has("ManageGuild")) {
            await interaction.deferUpdate();
            return;
        }

        await greetings.setChannel(guild.id, kind, values[0]);

        emitResponder("/settings/greetings", interaction);
    },
});

createResponder({
    customId: "/settings/greetings/:kind/message",
    types: [ResponderType.Button, ResponderType.ModalComponent],
    cache: "cached",
    parse: parseKind,
    async run(interaction, { kind }) {
        const { guild, member } = interaction;

        if (!member.permissions.has("ManageGuild")) {
            await interaction.deferUpdate();
            return;
        }

        if (interaction.isButton()) {
            const { message } = await greetings.fetch(guild.id, kind);

            await interaction.showModal({
                customId: interaction.customId,
                title: `Mensagem de ${greetings.info[kind].label.toLowerCase()}`,
                components: createModalFields(
                    createLabel(
                        "Mensagem",
                        `Variáveis: ${greetings.variables.join(" ")}`,
                        createTextInput({
                            customId: "message",
                            style: TextInputStyle.Paragraph,
                            required: true,
                            maxLength: greetings.maxMessageLength,
                            value: message,
                        }),
                    ),
                ),
            });
            return;
        }

        const { fields } = interaction;

        const message = fields.getTextInputValue("message");

        const result = await greetings.setMessage(guild.id, kind, message);
        if (!result.success) {
            await interaction.reply(res.danger(`${icon.danger} ${result.error}`));
            return;
        }

        emitResponder("/settings/greetings", interaction);
    },
});
