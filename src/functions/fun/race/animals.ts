import { random } from "../../utils/random.js";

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
    return random.shuffle(animals).slice(0, animalsPerRace);
}
