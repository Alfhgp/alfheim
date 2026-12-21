import { icon, moderation, text } from "#functions";
import type { HistoryPage, PunishmentRecord, PunishmentStatus } from "#types/moderation.js";
import { createNav, createPagination } from "../../nav.js";
import { brBuilder, createContainer, createRow, createThumbArea, limitText, Separator } from "@magicyan/discord";
import { type InteractionReplyOptions, StringSelectMenuBuilder, time, userMention } from "discord.js";

const statusLabels = {
    active: "Ativa",
    expired: "Expirada",
    revoked: "Revogada",
    applied: "Aplicada",
} satisfies Record<PunishmentStatus, string>;

function describeRecord(record: PunishmentRecord): string {
    const { label, emoji } = moderation.punishmentInfo[record.type];

    const automatic = record.isAutomatic ? " (automática)" : "";
    const revokedBy = record.revokedBy ? ` por ${userMention(record.revokedBy)}` : "";
    const duration = record.duration ? ` - ${text.formatDuration(record.duration)}` : "";

    return brBuilder(
        `${emoji} **${label}**${automatic} - ${statusLabels[record.status]}${revokedBy}`,
        `> ${limitText(record.reason, 200)}`,
        `-# Por ${userMention(record.moderatorId)} em ${time(record.createdAt, "f")}${duration}`,
    );
}

export function moderationHistoryMenu<R>({ history, page, totalPages }: HistoryPage): R {
    const memberArea = history && [
        createThumbArea(
            brBuilder(
                `## ${history.displayName}`,
                `${icon.warn} ${text.formatCount(history.activeWarns, { one: "advertência ativa", other: "advertências ativas" })}`,
                `${icon.logs} ${text.formatCount(history.totalPunishments, { one: "punição registrada", other: "punições registradas" })}`,
                `-# ${icon.id} ${history.userId}`,
            ),
            history.avatarURL,
        ),
        Separator.Default,
        brBuilder(history.recent.map(describeRecord)),
        history.totalPunishments > history.recent.length &&
            `-# Mostrando as ${history.recent.length} punições mais recentes`,
    ];

    const revocable = history?.revocable ?? [];

    const revokeSelect =
        revocable.length > 0 &&
        createRow(
            new StringSelectMenuBuilder({
                customId: `/moderation/history/${page}/revoke`,
                placeholder: "Revogar uma punição",
                options: revocable.map(record => {
                    const { label, emoji } = moderation.punishmentInfo[record.type];

                    return {
                        label: `${label} - ${record.createdAt.toLocaleDateString("pt-BR")}`,
                        description: limitText(record.reason, 100),
                        emoji,
                        value: record.id,
                    };
                }),
            }),
        );

    const container = createContainer(
        constants.colors.primary,
        createNav("/moderation/main", { label: "Histórico", emoji: icon.logs }),
        Separator.Default,
        memberArea ?? "Nenhum membro foi punido neste servidor ainda.",
        revokeSelect,
        totalPages > 1 && [
            createPagination({ page, totalPages, customId: target => `/moderation/history/${target}` }),
            `-# Membro ${page + 1}/${totalPages}`,
        ],
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
