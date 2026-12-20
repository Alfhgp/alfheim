import type { PunishmentType } from "#database";
import { icon, type IconInfo } from "../../utils/emojis.js";
import type { PermissionsString } from "discord.js";

interface PunishmentInfo {
    label: string;
    action: string;
    past: string;
    emoji: IconInfo;
    permission: PermissionsString;
    isRevocable: boolean;
    hasDuration: boolean;
}

export const punishmentInfo = {
    ban: {
        label: "Banimento",
        action: "Banir",
        past: "banido",
        emoji: icon.hammer,
        permission: "BanMembers",
        isRevocable: true,
        hasDuration: false,
    },
    kick: {
        label: "Expulsão",
        action: "Expulsar",
        past: "expulso",
        emoji: icon.remove,
        permission: "KickMembers",
        isRevocable: false,
        hasDuration: false,
    },
    timeout: {
        label: "Silenciamento",
        action: "Silenciar",
        past: "silenciado",
        emoji: icon.timedout,
        permission: "ModerateMembers",
        isRevocable: true,
        hasDuration: true,
    },
    warn: {
        label: "Advertência",
        action: "Advertir",
        past: "advertido",
        emoji: icon.warn,
        permission: "ModerateMembers",
        isRevocable: true,
        hasDuration: false,
    },
} satisfies Record<PunishmentType, PunishmentInfo>;

export const settingsPermission: PermissionsString = "ManageGuild";
