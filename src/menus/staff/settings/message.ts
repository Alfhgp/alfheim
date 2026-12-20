import type { GreetingKind } from "#database";
import { createContainer, createThumbArea } from "@magicyan/discord";
import type { MessageCreateOptions, User } from "discord.js";

interface GreetingMessageProps {
    kind: GreetingKind;
    user: User;
    text: string;
}

export function settingsGreetingMessageMenu<R>({ kind, user, text }: GreetingMessageProps): R {
    const isJoin = kind === "join";

    const container = createContainer(
        isJoin ? constants.colors.success : constants.colors.secondary,
        createThumbArea(text, user.displayAvatarURL()),
    );

    return {
        flags: ["IsComponentsV2"],
        components: [container],
        allowedMentions: isJoin ? { users: [user.id] } : { parse: [] },
    } satisfies MessageCreateOptions as R;
}
