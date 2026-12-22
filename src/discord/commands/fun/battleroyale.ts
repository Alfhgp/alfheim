import { createCommand } from "#base";
import { battleRoyale, icon, res } from "#functions";
import { menus } from "#menus";
import { ApplicationCommandType } from "discord.js";

createCommand({
    name: "battleroyale",
    description: "Entre na Arena e lute por sua vida!",
    type: ApplicationCommandType.ChatInput,
    async run(interaction) {
        const { channel, guild, user, client } = interaction;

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
