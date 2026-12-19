import { icon } from "#functions";
import { brBuilder, createContainer, createLinkButton, createRow, createThumbArea, Separator } from "@magicyan/discord";
import type { MessageReplyOptions } from "discord.js";

const repositoryURL = "https://github.com/alfhgp/alfheim";

interface AboutMenuProps {
    name: string;
    avatarURL: string;
}

export function aboutMenu<R>({ name, avatarURL }: AboutMenuProps): R {
    const container = createContainer(
        constants.colors.primary,
        createThumbArea(
            brBuilder(
                `## ${name}`,
                "Sou um bot de moderação do servidor feito pelos membros. Minha função é servir de forma simples e direta às necessidades do grupo.",
            ),
            avatarURL,
        ),
        Separator.Default,

        createRow(
            createLinkButton({
                url: repositoryURL,
                label: "Participe do meu desenvolvimento",
                emoji: icon.github,
            }),
        ),

        // createSection(
        //    "-# Participe do meu desenvolvimento",
        //    createLinkButton({ url: repositoryURL, label: "GitHub", emoji: icon.github }),
        //),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [], repliedUser: false },
    } satisfies MessageReplyOptions as R;
}
