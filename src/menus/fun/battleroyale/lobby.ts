import { battleRoyale, icon } from "#functions";
import type { Battle } from "#types/games.js";
import { brBuilder, createContainer, createRow, Separator } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions, time, userMention } from "discord.js";

export function battleRoyaleLobbyMenu<R>(battle: Battle): R {
    const { players } = battle;

    const hasEnoughPlayers = battleRoyale.hasEnoughPlayers(battle);
    const playerList = players.map(player => userMention(player.id)).join(", ");

    const customId = (action: string) => `/battleroyale/lobby/${action}`;

    const lobbyActions = createRow(
        new ButtonBuilder({
            customId: customId("join"),
            label: "Entrar / Sair",
            emoji: icon.add,
            style: ButtonStyle.Primary,
        }),
        new ButtonBuilder({
            customId: customId("start"),
            label: hasEnoughPlayers ? "Iniciar" : `Iniciar ${players.size}/${battleRoyale.minPlayers}`,
            emoji: icon.play,
            style: ButtonStyle.Success,
            disabled: !hasEnoughPlayers,
        }),
        new ButtonBuilder({
            customId: customId("cancel"),
            label: "Cancelar",
            emoji: icon.cancel,
            style: ButtonStyle.Danger,
        }),
    );

    const container = createContainer(
        constants.colors.primary,
        brBuilder(
            `### Jogadores - ${players.size}/${battleRoyale.maxPlayers}`,
            playerList || "-# Ninguém entrou ainda.",
        ),
        Separator.Default,
        battle.isLocked
            ? "-# A batalha começou!"
            : [
                  lobbyActions,
                  `-# Criada por ${userMention(battle.hostId)} - começa sozinha ${time(battle.startsAt, "R")} se ninguém mais entrar`,
              ],
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
