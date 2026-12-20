import { createResponder } from "#base";
import { punishmentTypes } from "#database";
import { discord, icon, moderation, res } from "#functions";
import { menus } from "#menus";
import { ResponderType } from "@constatic/base";
import { createCheckbox, createLabel, createModalFields, createTextInput, limitText } from "@magicyan/discord";
import { TextInputStyle } from "discord.js";
import { z } from "zod";

const userNotFound = `${icon.danger} Não encontrei este usuário.`;

createResponder({
    customId: "/moderation/punish/select",
    types: [ResponderType.UserSelect],
    cache: "cached",
    async run(interaction) {
        const { member, values } = interaction;

        const [userId] = values;

        await interaction.deferUpdate();

        const target = await moderation.fetchPunishTarget(member, userId);
        if (!target) {
            await interaction.followUp(res.danger(userNotFound));
            return;
        }

        await interaction.editReply(menus.moderation.punish(target));
    },
});

createResponder({
    customId: "/moderation/punish/:userId/:type",
    types: [ResponderType.Button, ResponderType.ModalComponent],
    cache: "cached",
    parse: z.object({
        userId: z.string(),
        type: z.enum(punishmentTypes),
    }).parse,
    async run(interaction, { userId, type }) {
        const { guild, member } = interaction;
        const { action, hasDuration } = moderation.punishmentInfo[type];

        const { member: target, user } = await discord.fetchGuildUser(guild, userId);
        if (!user) {
            await interaction.reply(res.danger(userNotFound));
            return;
        }

        const check = moderation.checkPunishment(member, userId, target, type);
        if (!check.success) {
            await interaction.deferUpdate();

            const refreshedTarget = await moderation.fetchPunishTarget(member, userId);

            await interaction.editReply(menus.moderation.punish(refreshedTarget ?? undefined));
            return;
        }

        if (interaction.isButton()) {
            await interaction.showModal({
                customId: interaction.customId,
                title: limitText(`${action} ${user.username}`, 45),
                components: createModalFields(
                    `Você vai **${action.toLowerCase()}** ${user.username}. O membro recebe o motivo via dm.`,
                    createLabel(
                        "Motivo",
                        "Fica registrado no histórico de punições",
                        createTextInput({
                            customId: "reason",
                            style: TextInputStyle.Paragraph,
                            required: true,
                            maxLength: 512,
                        }),
                    ),
                    hasDuration &&
                        createLabel(
                            "Duração",
                            "Exemplos: 30m, 1h, 1d12h (até 28 dias)",
                            createTextInput({ customId: "duration", required: true, maxLength: 20 }),
                        ),
                    createLabel(
                        "Confirmação",
                        `Marque para ${action.toLowerCase()} ${user.username}`,
                        createCheckbox("confirm"),
                    ),
                ),
            });
            return;
        }

        const { fields } = interaction;

        const isConfirmed = fields.getCheckbox("confirm");
        if (!isConfirmed) {
            await interaction.reply(res.warning(`${icon.warn} A punição não foi aplicada porque não foi confirmada.`));
            return;
        }

        const reason = fields.getTextInputValue("reason");
        const duration = hasDuration
            ? moderation.parseTimeoutDuration(fields.getTextInputValue("duration"))
            : undefined;
        if (duration === null) {
            await interaction.reply(res.danger(`${icon.danger} ${moderation.invalidDurationError}`));
            return;
        }

        await interaction.deferUpdate();

        const result = await moderation.applyPunishment(
            {
                guild,
                user,
                moderatorId: member.id,
                type,
                reason,
                duration,
            },
            menus.moderation.notice,
        );

        if (!result.success) {
            await interaction.followUp(res.danger(`${icon.danger} ${result.error}`));
            return;
        }

        const refreshedTarget = await moderation.fetchPunishTarget(member, userId);

        await interaction.editReply(menus.moderation.punish(refreshedTarget ?? undefined));

        const { automatic } = result;
        if (automatic && !automatic.isApplied) {
            await interaction.followUp(
                res.danger(
                    `${icon.danger} Não consegui aplicar a regra de ${automatic.rule.warns} advertências. Verifique as minhas permissões e cargos.`,
                ),
            );
        }
    },
});
