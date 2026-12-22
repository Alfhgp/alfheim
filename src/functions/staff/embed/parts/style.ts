import type { EmbedPart } from "#types/embed.js";
import { icon } from "../../../utils/emojis.js";
import { capitalize, createCheckbox, createLabel, hexToRgb } from "@magicyan/discord";
import { StringSelectMenuBuilder } from "discord.js";
import { z } from "zod";

const palette = Object.entries(constants.colors);

export const colorPart: EmbedPart = {
    label: "Cor",
    description: "Cor da barra lateral, da paleta do projeto",
    emoji: icon.color,
    inputs: embed => [
        createLabel(
            "Cor",
            "Escolha uma cor da paleta",
            new StringSelectMenuBuilder({
                customId: "color",
                required: true,
                options: palette.map(([name, hex]) => ({
                    label: capitalize(name),
                    description: hex,
                    value: hex,
                    emoji: icon.color,
                    default: hexToRgb(hex) === embed.color,
                })),
            }),
        ),
    ],
    schema: () =>
        z
            .object({
                color: z.tuple([z.enum(Object.values(constants.colors), "Cor: escolha uma cor da paleta")]),
            })
            .transform(({ color: [hex] }) => ({ color: hexToRgb(hex) })),
};

export const timestampPart: EmbedPart = {
    label: "Timestamp",
    description: "Data e hora do envio no footer da embed",
    emoji: icon.timestamp,
    inputs: embed => [
        createLabel(
            "Mostrar data e hora",
            "Marque para exibir o momento em que a mensagem for enviada",
            createCheckbox("timestamp", Boolean(embed.timestamp)),
        ),
    ],
    schema: embed =>
        z.object({ timestamp: z.boolean() }).transform(({ timestamp }) => ({
            timestamp: timestamp ? (embed.timestamp ?? new Date().toISOString()) : undefined,
        })),
};
