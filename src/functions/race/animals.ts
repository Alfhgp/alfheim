import { shuffle } from "../utils/common.js";

const animals = `
  🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🙈 🐵 🐸 🐷 🐮 🦁 🐯 🐨 🐒 🙉 🐔 🐧 🐦 🐤 🐴 🐗
  🐺 🦇 🦉 🦅 🐦‍⬛ 🦆 🪿 🦄 🫎 🐝 🪱 🐛 🦋 🐌 🐞 🐜 🐢 🦂 🕷️ 🦗 🪳 🪲 🪰 🐍 🦎
  🦖 🦕 🐙 🦑 🪼 🦐 🦞 🦭 🦈 🐋 🐬 🐟 🐠 🦀 🐊 🐅 🐆 🦓 🦍 🦧 🦣 🐘 🦛 🐄 🐂
  🐃 🦬 🦘 🦒 🐫 🦏 🫏 🐖 🐎 🐑 🦙 🐐 🦌 🐕 🦃 🐓 🐩 🦤 🦚 🦜 🦩 🐿️ 🐀 🐁 🦥 🦔
`
    .trim()
    .split(/\s+/);

const animalsPerRace = 24;

export function pickAnimals(): string[] {
    return shuffle(animals).slice(0, animalsPerRace);
}
