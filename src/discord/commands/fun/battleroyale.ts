import { createCommand } from "#base";
import { battleRoyale, icon, rankings, res } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandOptionType, ApplicationCommandType } from "discord.js";

createCommand({
    name: "battleroyale",
    description: "Entre na Arena e lute por sua vida!",
    type: ApplicationCommandType.ChatInput,
    options: [
        {
            name: "iniciar",
            description: "Abra uma partida de Battle Royale neste canal",
            type: ApplicationCommandOptionType.Subcommand,
        },
        {
            name: "ranking",
            description: "Veja o ranking global do Battle Royale",
            type: ApplicationCommandOptionType.Subcommand,
            options: [
                {
                    name: "categoria",
                    description: "Categoria do ranking (padrão: vitoriosos)",
                    type: ApplicationCommandOptionType.String,
                    choices: rankings.choices("battleroyale"),
                },
            ],
        },
    ],
    async run(interaction) {
        const { options, channel, guild, user, client } = interaction;

        const subcommand = options.getSubcommand(true);

        if (subcommand === "ranking") {
            const category = options.getString("categoria") ?? "wins";

            await interaction.deferReply();

            const view = await rankings.fetch("battleroyale", category, user);

            await interaction.editReply(menus.ranking(view));
            return;
        }

        if (!channel) {
            await interaction.reply(res.danger(`${icon.danger} Não é possível iniciar uma batalha neste canal.`));
            return;
        }

        if (battleRoyale.find(channel.id)) {
            await interaction.reply(
                res.danger(
                    `${icon.danger} Já existe um Battle Royale neste canal, espere ele acabar para começar outro.`,
                ),
            );
            return;
        }

        const battle = battleRoyale.create({
            channelId: channel.id,
            hostId: user.id,
            guildName: guild.name,
            botName: client.user.username,
        });

        try {
            await interaction.reply(menus.battleRoyale.lobby(battle));

            const lobby = await interaction.fetchReply();
            battle.lobbyMessageId = lobby.id;

            const outcome = await battleRoyale.waitForLobby(battle);
            if (outcome === "cancel") {
                await lobby.delete().catch(() => null);
                return;
            }

            if (!battleRoyale.hasEnoughPlayers(battle)) {
                await lobby.delete().catch(() => null);
                await channel.send(
                    res
                        .danger(`${icon.danger} Quantidade de jogadores insuficiente. Battle Royale cancelado.`)
                        .public(),
                );
                return;
            }

            await lobby.edit(menus.battleRoyale.lobby(battle));

            await battleRoyale.run(battle, channel, menus.battleRoyale.arena);

            await lobby.delete().catch(() => null);
            await channel.send(menus.battleRoyale.result(battle));
            await battleRoyale.saveStats(battle);
        } finally {
            battleRoyale.end(channel.id);
        }
    },
});
