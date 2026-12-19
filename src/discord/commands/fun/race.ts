import { createCommand } from "#base";
import { icon, raceGame, rankings, res } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandOptionType, ApplicationCommandType } from "discord.js";

createCommand({
    name: "corrida",
    description: "Corra com animais e boa sorte!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "iniciar",
            description: "Abra uma corrida neste canal",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "jogadores",
                    description: `Limite de jogadores nesta partida (${raceGame.minRunners}~${raceGame.maxRunners})`,
                    type: ApplicationCommandOptionType.Integer,
                    minValue: raceGame.minRunners,
                    maxValue: raceGame.maxRunners,
                },
                {
                    name: "distancia",
                    description: `Distância a ser percorrida (1~${raceGame.maxDistance})`,
                    type: ApplicationCommandOptionType.Integer,
                    minValue: 1,
                    maxValue: raceGame.maxDistance,
                },
            ],
        },
        {
            name: "ranking",
            description: "Veja o ranking global das corridas",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "categoria",
                    description: "Categoria do ranking (padrão: vencedores)",
                    type: ApplicationCommandOptionType.String,
                    choices: rankings.choices("race"),
                },
            ],
        },
    ],
    async run(interaction) {
        const { options, channel, user } = interaction;

        const subcommand = options.getSubcommand(true);

        if (subcommand === "ranking") {
            const category = options.getString("categoria") ?? "wins";

            await interaction.deferReply();

            const view = await rankings.fetch("race", category, user);

            await interaction.editReply(menus.ranking(view));
            return;
        }

        if (!channel) {
            await interaction.reply(res.danger(`${icon.danger} Não é possível iniciar uma corrida neste canal.`));
            return;
        }

        if (raceGame.find(channel.id)) {
            await interaction.reply(
                res.danger(`${icon.danger} Já existe uma corrida neste canal, espere ela acabar para começar outra.`),
            );
            return;
        }

        const maxRunners = options.getInteger("jogadores") ?? raceGame.maxRunners;
        const goal = options.getInteger("distancia") ?? raceGame.maxDistance;

        const race = raceGame.create({
            channelId: channel.id,
            hostId: user.id,
            maxRunners,
            goal,
        });

        try {
            await interaction.reply(menus.race.lobby(race));

            const lobby = await interaction.fetchReply();
            race.lobbyMessageId = lobby.id;

            const outcome = await raceGame.waitForLobby(race);
            if (outcome === "cancel") {
                await lobby.delete().catch(() => null);
                return;
            }

            if (!raceGame.hasEnoughRunners(race)) {
                await lobby.delete().catch(() => null);
                await channel.send(
                    res.danger(`${icon.danger} Quantidade de corredores insuficiente. Corrida cancelada.`).public(),
                );
                return;
            }

            await lobby.edit(menus.race.lobby(race));

            const ranking = await raceGame.run(race, channel, menus.race.track);

            await lobby.delete().catch(() => null);
            await channel.send(menus.race.result(ranking));
            await raceGame.saveStats(ranking);
        } finally {
            raceGame.end(channel.id);
        }
    },
});
