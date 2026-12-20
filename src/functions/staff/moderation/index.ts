import { applyPunishment } from "./apply.js";
import { invalidDurationError, parseTimeoutDuration } from "./duration.js";
import { fetchHistoryPage } from "./history.js";
import { checkPunishment } from "./permissions.js";
import { punishmentInfo, settingsPermission } from "./punishments.js";
import { revokePunishment } from "./revoke.js";
import { addWarnRule, maxWarnRules } from "./rules.js";
import { fetchPunishTarget } from "./target.js";

export type { PunishmentNotice } from "./apply.js";
export type { HistoryPage, PunishmentRecord, PunishmentStatus } from "./history.js";
export type { PunishTarget } from "./target.js";

export const moderation = {
    punishmentInfo,
    settingsPermission,
    maxWarnRules,
    parseTimeoutDuration,
    invalidDurationError,
    checkPunishment,
    fetchPunishTarget,
    applyPunishment,
    fetchHistoryPage,
    revokePunishment,
    addWarnRule,
};
