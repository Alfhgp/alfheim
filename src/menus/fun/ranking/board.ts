import { icon, rankings, type RankingView, text } from "#functions";
import type { RankingBoard, RankingOption } from "#types/ranking.js";
import { createPagination } from "../../nav.js";
import { createGameSelect } from "./nav.js";
import { brBuilder, createContainer, createRow, createThumbArea, Separator } from "@magicyan/discord";
import { type InteractionReplyOptions, StringSelectMenuBuilder } from "discord.js";

const pageSize = 10;

const personalOption = {
    label: "Meus status",
    description: "Confira suas pontuações",
    emoji: icon.user,
} satisfies RankingOption;

type PersonalView = Extract<RankingView, { kind: "personal" }>;
type LeaderboardView = Extract<RankingView, { kind: "leaderboard" }>;

function personalBody({ username, avatarURL, standings }: PersonalView, board: RankingBoard) {
    const stats = standings
        ? standings.map(({ field, value, position }) => {
              const category = board.categories[field];

              return brBuilder(
                  `${category.emoji} **${text.formatCount(value, category.unit)}**`,
                  `-# ${position ? `${position}º lugar` : "Sem posição"} em ${category.label.toLowerCase()}`,
              );
          })
        : ["Você ainda não jogou. Entre em uma partida para aparecer no ranking!"];

    return createThumbArea(brBuilder(`### ${username}`, stats), avatarURL);
}

function leaderboardBody(view: LeaderboardView, board: RankingBoard, pageStart: number) {
    const { unit } = board.categories[view.field];

    const visible = view.entries.slice(pageStart, pageStart + pageSize).map((entry, index) => ({
        position: pageStart + index + 1,
        name: entry.userId === view.viewerId ? `**${entry.username}** (você)` : entry.username,
        value: text.formatCount(entry.value, unit),
    }));

    if (visible.length < 1) {
        return "Ninguém entrou neste ranking ainda.";
    }

    return brBuilder(visible.map(({ position, name, value }) => `${text.formatPosition(position)} ${name} - ${value}`));
}

export function rankingBoardMenu<R>(view: RankingView, page = 0): R {
    const { game, viewerId } = view;

    const board = rankings.boards[game];
    const selected = view.kind === "leaderboard" ? view.field : rankings.personalCategory;

    const totalEntries = view.kind === "leaderboard" ? view.entries.length : 0;
    const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
    const currentPage = Math.min(Math.max(page, 0), totalPages - 1);

    const options = [
        ...Object.entries(board.categories).map(([value, category]) => ({ value, ...category })),
        { value: rankings.personalCategory, ...personalOption },
    ];

    const categorySelect = createRow(
        new StringSelectMenuBuilder({
            customId: `/ranking/${viewerId}/${game}`,
            placeholder: "Categorias do ranking",
            options: options.map(({ value, label, description, emoji }) => ({
                value,
                label,
                description,
                emoji,
                default: value === selected,
            })),
        }),
    );

    const body =
        view.kind === "personal" ? personalBody(view, board) : leaderboardBody(view, board, currentPage * pageSize);

    const container = createContainer(
        constants.colors.primary,
        createGameSelect(viewerId, game),
        categorySelect,
        Separator.Default,
        body,
        totalPages > 1 && [
            createPagination({
                page: currentPage,
                totalPages,
                customId: target => `/ranking/${viewerId}/${game}/${selected}/${target}`,
            }),
            `-# Página ${currentPage + 1}/${totalPages}`,
        ],
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
    } satisfies InteractionReplyOptions as R;
}
