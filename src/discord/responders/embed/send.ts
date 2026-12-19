import { createResponder } from "#base";
import { embedBuilder, icon, res } from "#functions";
import { menus } from "#menus";
import { emitResponder, ResponderType } from "@constatic/base";
import { brBuilder, createLinkButton } from "@magicyan/discord";
import { channelMention } from "discord.js";
import { z } from "zod";

const noChannel = "none";

createResponder({
    customId: "/embed/send/:method/:page",
    types: [ResponderType.Button, ResponderType.StringSelect],
    cache: "cached",
    async run(interaction, { method, page }) {
        const channelId = interaction.isStringSelectMenu() ? interaction.values[0] : noChannel;

        emitResponder(`/embed/send/${method}/${page}/${channelId}`, interaction);
    },
});

createResponder({
    customId: "/embed/send/:method/:page/:channelId",
    types: [ResponderType.Button, ResponderType.StringSelect],
    cache: "cached",
    parse: z.object({
        method: z.enum(embedBuilder.send.methods),
        page: z.coerce.number().int().min(0),
        channelId: z.string(),
    }).parse,
    async run(interaction, { method, page, channelId }) {
        const { member, message } = interaction;

        await interaction.update(
            menus.embed.send({
                embeds: embedBuilder.read(message),
                channels: embedBuilder.send.listChannels(member, method),
                method,
                page,
                channelId,
            }),
        );
    },
});

createResponder({
    customId: "/embed/publish/:method/:channelId",
    types: [ResponderType.Button],
    cache: "cached",
    parse: z.object({
        method: z.enum(embedBuilder.send.methods),
        channelId: z.string(),
    }).parse,
    async run(interaction, { method, channelId }) {
        const { member, message } = interaction;

        const embeds = embedBuilder.read(message);
        const noun = embeds.length > 1 ? "as embeds" : "a embed";

        const channel = embedBuilder.send.findChannel(member, channelId);
        if (!channel) {
            await interaction.reply(res.danger(`${icon.danger} Esse canal não existe mais. Escolha outro.`));
            return;
        }

        const check = embedBuilder.send.checkPermissions(channel, member, method);
        if (!check.success) {
            await interaction.reply(res.danger(`${icon.danger} ${check.error}`));
            return;
        }

        await interaction.deferUpdate();

        const sentMessage = await embedBuilder.send.deliver(channel, embeds, method);
        if (!sentMessage) {
            await interaction.followUp(
                res.danger(
                    brBuilder(
                        `${icon.danger} Não foi possível enviar ${noun} em ${channelMention(channel.id)}.`,
                        "-# O Discord recusou o envio. Tente novamente ou escolha outro canal.",
                    ),
                ),
            );
            return;
        }

        await interaction.editReply(
            res.success(
                `${icon.success} ${embeds.length > 1 ? "Embeds enviadas" : "Embed enviada"} em ${channelMention(channel.id)}${method === "webhook" ? " por webhook" : ""}.`,
                createLinkButton({ url: sentMessage.url, label: "Ver mensagem", emoji: icon.arrowsr }),
            ),
        );
    },
});
