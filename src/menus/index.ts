import { aboutMenu } from "./about/main.js";
import { afkNoticeMenu } from "./afk/notice.js";
import { battleRoyaleArenaMenu } from "./battleroyale/arena.js";
import { battleRoyaleLobbyMenu } from "./battleroyale/lobby.js";
import { battleRoyaleResultMenu } from "./battleroyale/result.js";
import { embedFieldsMenu } from "./embed/fields.js";
import { embedMainMenu } from "./embed/main.js";
import { embedSendMenu } from "./embed/send.js";
import { greetingMessageMenu } from "./greetings/message.js";
import { imagesMenu } from "./images/main.js";
import { moderationHistoryMenu } from "./moderation/history.js";
import { moderationMainMenu } from "./moderation/main.js";
import { moderationNoticeMenu } from "./moderation/notice.js";
import { moderationPunishMenu } from "./moderation/punish.js";
import { moderationRulesMenu } from "./moderation/rules.js";
import { raceLobbyMenu } from "./race/lobby.js";
import { raceResultMenu } from "./race/result.js";
import { raceTrackMenu } from "./race/track.js";
import { rankingMenu } from "./ranking/main.js";
import { settingsGreetingsMenu } from "./settings/greetings.js";
import { settingsMainMenu } from "./settings/main.js";

export const menus = {
    about: aboutMenu,
    afk: {
        notice: afkNoticeMenu,
    },
    battleRoyale: {
        lobby: battleRoyaleLobbyMenu,
        arena: battleRoyaleArenaMenu,
        result: battleRoyaleResultMenu,
    },
    embed: {
        main: embedMainMenu,
        fields: embedFieldsMenu,
        send: embedSendMenu,
    },
    greetings: {
        message: greetingMessageMenu,
    },
    images: imagesMenu,
    moderation: {
        main: moderationMainMenu,
        punish: moderationPunishMenu,
        rules: moderationRulesMenu,
        history: moderationHistoryMenu,
        notice: moderationNoticeMenu,
    },
    race: {
        lobby: raceLobbyMenu,
        track: raceTrackMenu,
        result: raceResultMenu,
    },
    ranking: rankingMenu,
    settings: {
        main: settingsMainMenu,
        greetings: settingsGreetingsMenu,
    },
};
