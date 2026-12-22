import type { Battle, Player } from "#types/games.js";
import { discord } from "../../utils/discord.js";
import { random } from "../../utils/random.js";
import { eventPhrases, killPhrases, respawnPhrase } from "./phrases.js";
import { alivePlayers, deadPlayers } from "./state.js";
import {
    type Collection,
    type GuildTextBasedChannel,
    type MessageCreateOptions,
    type MessageEditOptions,
    userMention,
} from "discord.js";
import { setTimeout } from "node:timers/promises";

const startDelay = 3_500;
const roundInterval = 4_500;
const resultDelay = 1_500;

type ArenaRenderer = (battle: Battle) => MessageCreateOptions & MessageEditOptions;

const maxEvents = 10;
const maxRespawns = 5;
const minAliveForEvent = 4;
const minDeadForRespawn = 4;
const eventChance = 3 / 9;
const respawnChance = 4 / 9;
const fallbackKillPhrase = "{player} foi eliminado.";
const playerPlaceholders = ["{player}", "{player1}", "{player2}", "{player3}"];

function isLucky(chance: number): boolean {
    return Math.random() < chance;
}

function drawPhrase(battle: Battle, phrases: string[]): string | undefined {
    const phrase = random.pick(phrases.filter(candidate => !battle.usedPhrases.has(candidate)));
    if (phrase) {
        battle.usedPhrases.add(phrase);
    }

    return phrase;
}

function fillPhrase(battle: Battle, phrase: string, players: Player[]): string {
    const filled = playerPlaceholders.reduce((text, placeholder, index) => {
        const player = players.at(index);

        return player ? text.replaceAll(placeholder, userMention(player.id)) : text;
    }, phrase);

    return filled.replaceAll("{bot}", battle.botName).replaceAll("{guild}", battle.guildName);
}

function tryEvent(battle: Battle, alive: Collection<string, Player>): string | undefined {
    const canHappen = alive.size >= minAliveForEvent && battle.events < maxEvents && isLucky(eventChance);
    if (!canHappen) return;

    const phrase = drawPhrase(battle, eventPhrases);
    if (!phrase) return;

    battle.events++;

    return fillPhrase(battle, phrase, random.shuffle(Array.from(alive.values())));
}

function tryRespawn(battle: Battle): string | undefined {
    const dead = deadPlayers(battle);

    const canHappen = dead.size >= minDeadForRespawn && battle.respawns < maxRespawns && isLucky(respawnChance);
    if (!canHappen) return;

    const revived = dead.random();
    if (!revived) return;

    revived.isAlive = true;
    battle.respawns++;

    return fillPhrase(battle, respawnPhrase, [revived]);
}

function eliminate(battle: Battle, alive: Collection<string, Player>): string | undefined {
    const victim = alive.random();
    if (!victim) return;

    victim.isAlive = false;

    const phrase = drawPhrase(battle, killPhrases) ?? fallbackKillPhrase;
    const killer = phrase.includes("{player1}") ? alivePlayers(battle).random() : undefined;
    if (killer) {
        killer.kills++;
    }

    return fillPhrase(battle, phrase, killer ? [victim, killer] : [victim]);
}

function playRound(battle: Battle): void {
    const alive = alivePlayers(battle);

    const entry = tryEvent(battle, alive) ?? tryRespawn(battle) ?? eliminate(battle, alive);
    if (entry) {
        battle.log.push(entry);
    }
}

function hasWinner(battle: Battle): boolean {
    return alivePlayers(battle).size <= 1;
}

export async function runBattle(battle: Battle, channel: GuildTextBasedChannel, renderArena: ArenaRenderer) {
    const arena = await discord.createLiveMessage(channel, renderArena(battle));

    try {
        await setTimeout(startDelay);

        while (!hasWinner(battle)) {
            playRound(battle);

            await arena.update(renderArena(battle));
            await setTimeout(roundInterval);
        }
    } finally {
        await arena.close();
    }

    await setTimeout(resultDelay);
}
