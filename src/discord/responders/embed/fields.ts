import { createResponder } from "#base";
import { embedBuilder, icon, res } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { brBuilder, createModalFields, modalFieldsToRecord } from "@magicyan/discord";
import { z } from "zod";

const paramsSchema = z.object({
    index: embedBuilder.positionSchema,
    position: embedBuilder.positionSchema,
});

createResponder({
    customId: "/embed/fields/:index/form/:position",
    types: [ResponderType.Button, ResponderType.ModalComponent],
    cache: "cached",
    parse: paramsSchema.parse,
    async run(interaction, { index, position }) {
        const { message, customId } = interaction;

        const embeds = embedBuilder.read(message);
        const editor = embedBuilder.fields.saver(position);

        if (interaction.isButton()) {
            const embed = embeds.at(index);
            if (!embed || editor.isAvailable?.(embed) === false) {
                await interaction.deferUpdate();
                return;
            }

            const field = embed.fields?.at(position);

            await interaction.showModal({
                customId,
                title: `Embed ${index + 1} - ${field ? `Field ${position + 1}` : "Novo field"}`,
                components: createModalFields(...embedBuilder.fields.inputs(field)),
            });
            return;
        }

        const values = modalFieldsToRecord(interaction.fields);

        const result = embedBuilder.update({ embeds, index, editor, values });

        if (!result.success) {
            await interaction.reply(res.danger(brBuilder(`${icon.danger} **Nada foi alterado**`, result.error)));
            return;
        }

        await interaction.update(menus.embed.fields({ embeds: result.embeds, index, position }));
    },
});

createResponder({
    customId: "/embed/fields/:index/remove/:position",
    types: [ResponderType.Button],
    cache: "cached",
    parse: paramsSchema.parse,
    async run(interaction, { index, position }) {
        const { message } = interaction;

        const result = embedBuilder.update({
            embeds: embedBuilder.read(message),
            index,
            editor: embedBuilder.fields.remover(position),
        });

        if (!result.success) {
            await interaction.reply(res.danger(brBuilder(`${icon.danger} **Nada foi alterado**`, result.error)));
            return;
        }

        await interaction.update(menus.embed.fields({ embeds: result.embeds, index }));
    },
});
