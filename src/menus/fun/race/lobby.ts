import { icon, raceGame } from "#functions";
import type { Race } from "#types/games.js";
import { brBuilder, createContainer, createRow, Separator, wrapButtons } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions, time, userMention } from "discord.js";

const animalsPerRow = 5;

export function raceLobbyMenu<R>(race: Race): R {
    const { runners } = race;

    const taken = raceGame.takenAnimals(race);
    const hasEnoughRunners = raceGame.hasEnoughRunners(race);
    const runnerList = runners.map(runner => `${runner.animal} ${userMention(runner.userId)}`);

    const customId = (action: string) => `/race/lobby/${action}`;

    const animalButtons = wrapButtons(
        animalsPerRow,
        race.animals.map(
            (animal, position) =>
                new ButtonBuilder({
                    customId: `/race/join/${position}`,
                    emoji: animal,
                    style: ButtonStyle.Secondary,
                    disabled: taken.has(animal),
                }),
        ),
    );

    const lobbyActions = createRow(
        new ButtonBuilder({
            customId: customId("start"),
            label: hasEnoughRunners ? "Iniciar" : `Iniciar ${runners.size}/${raceGame.minRunners}`,
            emoji: icon.play,
            style: ButtonStyle.Success,
            disabled: !hasEnoughRunners,
        }),
        new ButtonBuilder({
            customId: customId("leave"),
            label: "Sair",
            emoji: icon.remove,
            style: ButtonStyle.Secondary,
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
            `### Corredores - ${runners.size}/${race.maxRunners}`,
            runnerList.length > 0 ? runnerList : "-# Ninguém escolheu um animal ainda.",
        ),
        Separator.Default,
        race.isLocked
            ? "-# A corrida começou!"
            : [
                  ...animalButtons,
                  lobbyActions,
                  `-# Criada por ${userMention(race.hostId)} - começa sozinha ${time(race.startsAt, "R")}`,
              ],
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
