import type { GuildMember, ImageExtension, ImageURLOptions, User } from "discord.js";

const imageKinds = ["avatar", "guildAvatar", "banner", "guildBanner"] as const;

export type ImageKind = (typeof imageKinds)[number];

const imageSize = 4096;

const staticExtensions: ImageExtension[] = ["png", "jpg", "webp"];

export interface ImageFormat {
    label: string;
    url: string;
}

export interface ProfileImage {
    kind: ImageKind;
    url: string;
    formats: ImageFormat[];
}

interface ImageSource {
    hash: string;
    build(options: ImageURLOptions): string | null | undefined;
}

function imageSources(user: User, member: GuildMember | null): Record<ImageKind, ImageSource | null> {
    return {
        avatar: user.avatar ? { hash: user.avatar, build: options => user.avatarURL(options) } : null,
        banner: user.banner ? { hash: user.banner, build: options => user.bannerURL(options) } : null,
        guildAvatar: member?.avatar ? { hash: member.avatar, build: options => member.avatarURL(options) } : null,
        guildBanner: member?.banner ? { hash: member.banner, build: options => member.bannerURL(options) } : null,
    };
}

function toImage(kind: ImageKind, { hash, build }: ImageSource): ProfileImage | null {
    const isAnimated = hash.startsWith("a_");
    const extensions = isAnimated ? ["gif" as const, ...staticExtensions] : staticExtensions;

    const formats = extensions.flatMap(extension => {
        const url = build({ extension, forceStatic: extension !== "gif", size: imageSize });

        return url ? [{ label: extension.toUpperCase(), url }] : [];
    });

    const main = formats.at(0);

    return main ? { kind, url: main.url, formats } : null;
}

function listImages(user: User, member: GuildMember | null): ProfileImage[] {
    const sources = imageSources(user, member);

    const found = imageKinds.flatMap(kind => {
        const source = sources[kind];
        const image = source && toImage(kind, source);

        return image ? [image] : [];
    });

    if (sources.avatar) {
        return found;
    }

    const defaultAvatar = {
        kind: "avatar" as const,
        url: user.defaultAvatarURL,
        formats: [{ label: "PNG", url: user.defaultAvatarURL }],
    };

    return [defaultAvatar, ...found];
}

export const images = {
    kinds: imageKinds,
    list: listImages,
};
