import { createResponder } from "#base";
import { embedBuilder, icon, res } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { brBuilder, createModalFields, modalFieldsToRecord } from "@magicyan/discord";
import { z } from "zod";

createResponder({
    customId: "/embed/edit/:index/:part",
    types: [ResponderType.Button, ResponderType.ModalComponent],
    cache: "cached",
    parse: z.object({
        index: embedBuilder.positionSchema,
        part: z.enum(embedBuilder.partKeys),
    }).parse,
    async run(interaction, { index, part }) {
        const { message, customId } = interaction;

        const embeds = embedBuilder.read(message);
        const editor = embedBuilder.parts[part];

        if (interaction.isButton()) {
            const embed = embeds.at(index);
            if (!embed) {
                await interaction.deferUpdate();
                return;
            }

            await interaction.showModal({
                customId,
                title: `Embed ${index + 1} - ${editor.label}`,
                components: createModalFields(...editor.inputs(embed)),
            });
            return;
        }

        const values = modalFieldsToRecord(interaction.fields);

        const result = embedBuilder.update({ embeds, index, editor, values });

        if (!result.success) {
            await interaction.reply(res.danger(brBuilder(`${icon.danger} **Nada foi alterado**`, result.error)));
            return;
        }

        await interaction.update(menus.embed.main({ embeds: result.embeds, index, part }));
    },
});
