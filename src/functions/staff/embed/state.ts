import type { APIEmbed, Message } from "discord.js";

export const maxEmbeds = 10;

const maxTotalCharacters = 6000;

function countCharacters(embeds: APIEmbed[]): number {
    return embeds
        .flatMap(embed => [
            embed.title,
            embed.description,
            embed.author?.name,
            embed.footer?.text,
            ...(embed.fields ?? []).flatMap(field => [field.name, field.value]),
        ])
        .reduce((total, text = "") => total + text.length, 0);
}

export function findTotalLimitError(embeds: APIEmbed[]): string | null {
    const total = countCharacters(embeds);
    if (total <= maxTotalCharacters) {
        return null;
    }

    return `A mensagem ficaria com ${total} caracteres somando todas as embeds, mas o limite do Discord é ${maxTotalCharacters}.`;
}

const visibleParts = ["title", "description", "author", "footer", "image", "thumbnail"] as const;

export function hasVisibleContent(embed: APIEmbed): boolean {
    return visibleParts.some(key => embed[key]) || Boolean(embed.fields?.length);
}

export function hexToNumber(hex: string): number {
    return Number.parseInt(hex.slice(1), 16);
}

export function createDefaultEmbed(): APIEmbed {
    return {
        description: "Escreva aqui a descrição da sua embed",
        color: hexToNumber(constants.colors.azoxo),
    };
}

export function readEmbeds(message: Message): APIEmbed[] {
    return message.embeds.map(({ data }) => ({
        title: data.title,
        description: data.description,
        url: data.url,
        color: data.color,
        timestamp: data.timestamp,
        fields: data.fields,
        author: data.author && {
            name: data.author.name,
            url: data.author.url,
            icon_url: data.author.icon_url,
        },
        footer: data.footer && {
            text: data.footer.text,
            icon_url: data.footer.icon_url,
        },
        image: data.image && { url: data.image.url },
        thumbnail: data.thumbnail && { url: data.thumbnail.url },
    }));
}
