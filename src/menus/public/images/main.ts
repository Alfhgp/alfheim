import { icon, type IconInfo, type ImageKind, images } from "#functions";
import { brBuilder, createContainer, createMediaGallery, createRow, Separator } from "@magicyan/discord";
import {
    ButtonBuilder,
    ButtonStyle,
    type GuildMember,
    type InteractionReplyOptions,
    type User,
    UserSelectMenuBuilder,
} from "discord.js";

const kindTabs = {
    avatar: { label: "Global", emoji: icon.user, title: "Avatar global" },
    banner: { label: "Global", emoji: icon.image, title: "Banner global" },
    guildAvatar: { label: "Servidor", emoji: icon.user, title: "Avatar do servidor" },
    guildBanner: { label: "Servidor", emoji: icon.image, title: "Banner do servidor" },
} satisfies Record<ImageKind, { label: string; emoji: IconInfo; title: string }>;

interface ImagesMenuProps {
    user: User;
    member: GuildMember | null;
    ownerId: string;
    kind: ImageKind;
}

export function imagesMenu<R>({ user, member, ownerId, kind }: ImagesMenuProps): R {
    const available = images.list(user, member);
    const current = available.find(image => image.kind === kind) ?? available[0];
    const displayName = member?.displayName ?? user.displayName;
    const downloadLinks = current.formats.map(format => `[${format.label}](${format.url})`).join(" - ");

    const tabs =
        available.length > 1 &&
        createRow(
            available.map(
                image =>
                    new ButtonBuilder({
                        customId: `/images/${ownerId}/${user.id}/${image.kind}`,
                        label: kindTabs[image.kind].label,
                        emoji: kindTabs[image.kind].emoji,
                        style: image.kind === current.kind ? ButtonStyle.Primary : ButtonStyle.Secondary,
                        disabled: image.kind === current.kind,
                    }),
            ),
        );

    const userSelect = new UserSelectMenuBuilder({
        customId: `/images/${ownerId}`,
        placeholder: "Ver as imagens de outro usuário",
    }).setDefaultUsers(user.id);

    const container = createContainer(
        user.accentColor ?? constants.colors.primary,
        brBuilder(`## ${displayName}`, displayName !== user.username && `-# @${user.username}`),
        createMediaGallery({ media: { url: current.url }, description: kindTabs[current.kind].title }),
        `-# ${kindTabs[current.kind].title} - baixar em ${downloadLinks}`,
        Separator.Default,
        tabs,
        createRow(userSelect),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: { parse: [] },
    } satisfies InteractionReplyOptions as R;
}
