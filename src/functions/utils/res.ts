import { type ComponentData, createContainer, isAttachment, withProperties } from "@magicyan/discord";
import { MessageFlags } from "discord.js";

type UnusedProps = "content" | "embeds" | "components" | "ephemeral" | "fetchReply";

type ResFunction = <R>(...components: ComponentData[]) => R & {
    with<R>(options: Partial<Omit<R, UnusedProps>>): R;
    public<R>(): R;
};

type Res = Record<keyof typeof constants.colors, ResFunction>;

export const res: Res = Object.entries(constants.colors).reduce(
    (acc, [key, color]) => ({
        ...acc,
        [key](...components: ComponentData[]) {
            const container = createContainer(color, components);
            const files = components.filter(isAttachment);
            const defaults = {
                files,
                flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
                components: [container],
                content: null,
                embeds: [],
                withComponents: true,
            };
            const withFunc = (options: object) => {
                if ("flags" in options && Array.isArray(options.flags)) {
                    const flags: unknown[] = options.flags;

                    options.flags = Array.from(new Set([MessageFlags.IsComponentsV2, ...flags]));
                }

                if ("files" in options && Array.isArray(options.files)) {
                    const extraFiles: unknown[] = options.files;

                    options.files = [...files, ...extraFiles];
                }

                return { ...defaults, ...options };
            };

            const publicFunc = () => ({ ...defaults, flags: [MessageFlags.IsComponentsV2] });

            return withProperties(defaults, { with: withFunc, public: publicFunc });
        },
    }),
    {} as Res,
);
