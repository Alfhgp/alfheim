import { battleRoyaleArenaMenu } from "./fun/battleroyale/arena.js";
import { battleRoyaleLobbyMenu } from "./fun/battleroyale/lobby.js";
import { battleRoyaleResultMenu } from "./fun/battleroyale/result.js";
import { raceLobbyMenu } from "./fun/race/lobby.js";
import { raceResultMenu } from "./fun/race/result.js";
import { raceTrackMenu } from "./fun/race/track.js";
import { rankingBoardMenu } from "./fun/ranking/board.js";
import { rankingHomeMenu } from "./fun/ranking/home.js";
import { aboutMenu } from "./public/about/main.js";
import { afkNoticeMenu } from "./public/afk/notice.js";
import { imagesMenu } from "./public/images/main.js";
import { previewMenu } from "./public/previews/main.js";
import { embedFieldsMenu } from "./staff/embed/fields.js";
import { embedMainMenu } from "./staff/embed/main.js";
import { embedSendMenu } from "./staff/embed/send.js";
import { moderationHistoryMenu } from "./staff/moderation/history.js";
import { moderationMainMenu } from "./staff/moderation/main.js";
import { moderationNoticeMenu } from "./staff/moderation/notice.js";
import { moderationPunishMenu } from "./staff/moderation/punish.js";
import { moderationRulesMenu } from "./staff/moderation/rules.js";

export const menus = {
    battleRoyale: {
        lobby: battleRoyaleLobbyMenu,
        arena: battleRoyaleArenaMenu,
        result: battleRoyaleResultMenu,
    },
    race: {
        lobby: raceLobbyMenu,
        track: raceTrackMenu,
        result: raceResultMenu,
    },
    ranking: {
        home: rankingHomeMenu,
        board: rankingBoardMenu,
    },

    about: aboutMenu,
    afk: {
        notice: afkNoticeMenu,
    },
    images: imagesMenu,
    preview: previewMenu,

    embed: {
        main: embedMainMenu,
        fields: embedFieldsMenu,
        send: embedSendMenu,
    },
    moderation: {
        main: moderationMainMenu,
        punish: moderationPunishMenu,
        rules: moderationRulesMenu,
        history: moderationHistoryMenu,
        notice: moderationNoticeMenu,
    },
};
