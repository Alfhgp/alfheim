import { fieldInputs, fieldRemover, fieldSaver, maxFields } from "./fields.js";
import { embedPartKeys, embedParts } from "./parts/index.js";
import { checkSendPermissions, findEmbedChannel, listSendableChannels, sendEmbeds, sendMethods } from "./send.js";
import { createDefaultEmbed, findTotalLimitError, maxEmbeds, readEmbeds } from "./state.js";
import { updateEmbed } from "./update.js";
import { z } from "zod";

export type { EmbedPartKey } from "./parts/index.js";
export type { ChannelOption, SendMethod } from "./send.js";

export const embedBuilder = {
    maxEmbeds,
    maxFields,
    parts: embedParts,
    partKeys: embedPartKeys,
    positionSchema: z.coerce.number().int().min(0),
    createDefault: createDefaultEmbed,
    read: readEmbeds,
    update: updateEmbed,
    findTotalLimitError,
    send: {
        methods: sendMethods,
        listChannels: listSendableChannels,
        findChannel: findEmbedChannel,
        checkPermissions: checkSendPermissions,
        deliver: sendEmbeds,
    },
    fields: {
        inputs: fieldInputs,
        saver: fieldSaver,
        remover: fieldRemover,
    },
};
