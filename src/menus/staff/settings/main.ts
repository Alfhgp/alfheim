import { icon, type IconInfo } from "#functions";
import { brBuilder, createContainer, createSection, Separator } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle, type InteractionReplyOptions } from "discord.js";

interface SettingsArea {
    customId: string;
    label: string;
    description: string;
    emoji: IconInfo;
}

const areas: SettingsArea[] = [
    {
        customId: "/settings/greetings",
        label: "Entrada e saída",
        description: "Mensagens quando alguém entra ou sai do servidor",
        emoji: icon.users,
    },
];

export function settingsMainMenu<R>(guildName: string): R {
    const areaSections = areas.map(({ customId, label, description, emoji }) =>
        createSection(
            brBuilder(`### ${emoji} ${label}`, `-# ${description}`),
            new ButtonBuilder({ customId, label: "Abrir", emoji: icon.arrowr, style: ButtonStyle.Secondary }),
        ),
    );

    const container = createContainer(
        constants.colors.primary,
        brBuilder(`# ${icon.wrench} Configurações`, `-# ${guildName}`),
        Separator.Default,
        areaSections,
    );

    return {
        flags: ["Ephemeral", "IsComponentsV2"],
        components: [container],
    } satisfies InteractionReplyOptions as R;
}
