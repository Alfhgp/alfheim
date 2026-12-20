import type { WarnRule } from "#database";
import { icon, moderation, text } from "#functions";
import { createNav } from "../../shared.js";
import { brBuilder, createContainer, createRow, Separator } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions, StringSelectMenuBuilder } from "discord.js";

const warnNoun = { one: "advertência", other: "advertências" };

function describeRule(rule: WarnRule): string {
    const { label } = moderation.punishmentInfo[rule.type];

    const duration = rule.duration ? ` por ${text.formatDuration(rule.duration)}` : "";

    return `${label}${duration}`;
}

export function moderationRulesMenu<R>(rules: WarnRule[], canManage: boolean): R {
    const ruleLines = rules.map(rule => {
        const { emoji } = moderation.punishmentInfo[rule.type];

        return `${emoji} **${text.formatCount(rule.warns, warnNoun)}**: ${describeRule(rule)}`;
    });

    const removeSelect =
        rules.length > 0 &&
        createRow(
            new StringSelectMenuBuilder({
                customId: "/moderation/rules/remove",
                placeholder: "Remover uma regra",
                disabled: !canManage,
                options: rules.map(rule => ({
                    label: text.formatCount(rule.warns, warnNoun),
                    description: describeRule(rule),
                    emoji: icon.trashcan,
                    value: `${rule.warns}`,
                })),
            }),
        );

    const container = createContainer(
        constants.colors.warning,
        createNav("/moderation/main", { label: "Advertências", emoji: icon.warn }),
        Separator.Default,
        brBuilder(
            `## ${icon.warn} Advertências`,
            "-# Ao atingir a quantidade de advertências, o membro recebe a punição da regra.",
        ),
        Separator.Default,
        ruleLines.length > 0 ? brBuilder(ruleLines) : "Nenhuma regra configurada.",
        removeSelect,
        createRow(
            new ButtonBuilder({
                customId: "/moderation/rules/add",
                label: "Adicionar regra",
                emoji: icon.add,
                style: ButtonStyle.Success,
                disabled: !canManage || rules.length >= moderation.maxWarnRules,
            }),
        ),
        !canManage && "-# Apenas quem pode gerenciar o servidor altera as regras.",
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
    } satisfies InteractionReplyOptions as R;
}
