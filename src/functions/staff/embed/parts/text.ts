import type { EmbedPart } from "#types/embed.js";
import { icon } from "../../../utils/emojis.js";
import { schemas } from "../../../utils/schemas.js";
import { createLabel, createTextInput } from "@magicyan/discord";
import { TextInputStyle } from "discord.js";
import { z } from "zod";

export const titlePart: EmbedPart = {
    label: "Título",
    description: "Texto em destaque no topo da embed",
    emoji: icon.title,
    inputs: embed => [
        createLabel(
            "Título",
            "Deixe vazio para remover",
            createTextInput({
                customId: "title",
                maxLength: 256,
                required: false,
                value: embed.title,
            }),
        ),
    ],
    schema: () => z.object({ title: schemas.optionalText("Título", 256) }),
};

export const descriptionPart: EmbedPart = {
    label: "Descrição",
    description: "Texto principal da embed",
    emoji: icon.description,
    inputs: embed => [
        createLabel(
            "Descrição",
            "Aceita markdown. Deixe vazio para remover",
            createTextInput({
                customId: "description",
                maxLength: 4000,
                required: false,
                value: embed.description,
                style: TextInputStyle.Paragraph,
            }),
        ),
    ],
    schema: () => z.object({ description: schemas.optionalText("Descrição", 4096) }),
};

export const urlPart: EmbedPart = {
    label: "URL do título",
    description: "Link aberto ao clicar no título",
    emoji: icon.url,
    inputs: embed => [
        createLabel(
            "URL do título",
            "Só aparece quando a embed tem título",
            createTextInput({
                customId: "url",
                value: embed.url,
                required: false,
                placeholder: "https://",
            }),
        ),
    ],
    schema: () => z.object({ url: schemas.optionalURL("URL do título") }),
};

export const authorPart: EmbedPart = {
    label: "Autor",
    description: "Nome, ícone e link do autor",
    emoji: icon.author,
    inputs: ({ author }) => [
        createLabel(
            "Nome",
            "Deixe vazio para remover o autor",
            createTextInput({
                customId: "name",
                maxLength: 256,
                required: false,
                value: author?.name,
            }),
        ),
        createLabel(
            "Ícone",
            "Link da imagem do ícone",
            createTextInput({
                customId: "icon_url",
                value: author?.icon_url,
                required: false,
                placeholder: "https://",
            }),
        ),
        createLabel(
            "Link",
            "Link aberto ao clicar no nome",
            createTextInput({
                customId: "url",
                value: author?.url,
                required: false,
                placeholder: "https://",
            }),
        ),
    ],
    schema: () =>
        z
            .object({
                name: schemas.optionalText("Nome do autor", 256),
                icon_url: schemas.optionalURL("Ícone do autor"),
                url: schemas.optionalURL("Link do autor"),
            })
            .refine(
                author => author.name || !(author.icon_url || author.url),
                "Autor: informe o nome para usar ícone ou link",
            )
            .transform(({ name, ...rest }) => ({
                author: name ? { name, ...rest } : undefined,
            })),
};

export const footerPart: EmbedPart = {
    label: "Footer",
    description: "Texto e ícone no final da embed",
    emoji: icon.footer,
    inputs: ({ footer }) => [
        createLabel(
            "Texto",
            "Deixe vazio para remover o footer",
            createTextInput({
                customId: "text",
                maxLength: 2048,
                required: false,
                value: footer?.text,
                style: TextInputStyle.Paragraph,
            }),
        ),
        createLabel(
            "Ícone",
            "Link da imagem do ícone",
            createTextInput({
                customId: "icon_url",
                value: footer?.icon_url,
                required: false,
                placeholder: "https://",
            }),
        ),
    ],
    schema: () =>
        z
            .object({
                text: schemas.optionalText("Texto do footer", 2048),
                icon_url: schemas.optionalURL("Ícone do footer"),
            })
            .refine(footer => footer.text || !footer.icon_url, "Footer: informe o texto para usar ícone")
            .transform(({ text, icon_url }) => ({
                footer: text ? { text, icon_url } : undefined,
            })),
};
