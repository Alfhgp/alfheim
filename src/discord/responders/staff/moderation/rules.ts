import { createResponder } from "#base";
import { db, warnRuleTypes } from "#database";
import { icon, moderation, res } from "#functions";
import { emitResponder, ResponderType } from "@constatic/base";
import { createLabel, createModalFields, createRadioGroup, createTextInput } from "@magicyan/discord";
import { z } from "zod";

createResponder({
    customId: "/moderation/rules/add",
    types: [ResponderType.Button, ResponderType.ModalComponent],
    cache: "cached",
    async run(interaction) {
        const { guild, member } = interaction;

        if (!member.permissions.has(moderation.settingsPermission)) {
            await interaction.deferUpdate();
            return;
        }

        if (interaction.isButton()) {
            await interaction.showModal({
                customId: interaction.customId,
                title: "Nova regra de advertência",
                components: createModalFields(
                    createLabel(
                        "Quantidade de advertências",
                        "A punição é aplicada quando o membro chegar exatamente a este número",
                        createTextInput({ customId: "warns", required: true, maxLength: 3, placeholder: "3" }),
                    ),
                    createLabel(
                        "Punição",
                        createRadioGroup({
                            customId: "type",
                            required: true,
                            options: warnRuleTypes.map(type => ({
                                label: moderation.punishmentInfo[type].label,
                                value: type,
                            })),
                        }),
                    ),
                    createLabel(
                        "Duração do silenciamento",
                        "Só para silenciamento. Exemplos: 30m, 1h, 1d12h (até 28 dias)",
                        createTextInput({ customId: "duration", required: false, maxLength: 20 }),
                    ),
                ),
            });
            return;
        }

        const { fields } = interaction;

        const warns = fields.getTextInputValue("warns");
        const type = z.enum(warnRuleTypes).parse(fields.getRadioGroup("type", true));
        const duration = fields.getTextInputValue("duration");

        const result = await moderation.addWarnRule(guild.id, { warns, type, duration });
        if (!result.success) {
            await interaction.reply(res.danger(`${icon.danger} ${result.error}`));
            return;
        }

        emitResponder("/moderation/rules", interaction);
    },
});

createResponder({
    customId: "/moderation/rules/remove",
    types: [ResponderType.StringSelect],
    cache: "cached",
    async run(interaction) {
        const { guild, member, values } = interaction;

        if (!member.permissions.has(moderation.settingsPermission)) {
            await interaction.deferUpdate();
            return;
        }

        const warns = Number(values[0]);

        await db.guilds.removeWarnRule(guild.id, warns);

        emitResponder("/moderation/rules", interaction);
    },
});
