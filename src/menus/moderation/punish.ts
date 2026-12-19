import { icon, moderation, punishmentTypes, type PunishTarget, text } from "#functions";
import { createNav } from "../shared.js";
import { brBuilder, createContainer, createRow, createThumbArea, Separator } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions, time, UserSelectMenuBuilder } from "discord.js";

export function moderationPunishMenu<R>(target?: PunishTarget): R {
    const userSelect = new UserSelectMenuBuilder({
        customId: "/moderation/punish/select",
        placeholder: "Escolha um membro",
    });

    if (target) {
        userSelect.setDefaultUsers(target.id);
    }

    const targetArea = target && [
        Separator.Default,
        createThumbArea(
            brBuilder(
                `## ${target.displayName}`,
                `${icon.warn} ${text.formatCount(target.activeWarns, { one: "advertência ativa", other: "advertências ativas" })}`,
                target.timeoutEndsAt && `${icon.timedout} Silenciado até ${time(target.timeoutEndsAt, "f")}`,
                !target.isMember && `${icon.info} Não está no servidor`,
                target.blockedReason && `-# ${icon.danger} ${target.blockedReason}`,
            ),
            target.avatarURL,
        ),
        createRow(
            punishmentTypes.map(type => {
                const { action, emoji } = moderation.punishmentInfo[type];

                return new ButtonBuilder({
                    customId: `/moderation/punish/${target.id}/${type}`,
                    label: action,
                    emoji,
                    style: type === "warn" ? ButtonStyle.Primary : ButtonStyle.Danger,
                    disabled: !target.availableTypes.includes(type),
                });
            }),
        ),
    ];

    const container = createContainer(
        constants.colors.danger,
        createNav("/moderation/main", { label: "Punir", emoji: icon.hammer }),
        Separator.Default,
        brBuilder(`## ${icon.hammer} Punir`, "-# Escolha o membro e a punição"),
        createRow(userSelect),
        targetArea,
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
