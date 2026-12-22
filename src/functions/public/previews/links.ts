import type { PreviewLink } from "#types/previews.js";
import type { Result } from "#types/result.js";
import { fail } from "../../utils/result.js";
import { Collection } from "discord.js";

interface Platform {
    name: string;
    previewHost: string;
}

const reddit = {
    name: "Reddit",
    previewHost: "vxreddit.com",
} satisfies Platform;

const tiktok = {
    name: "TikTok",
    previewHost: "tnktok.com",
} satisfies Platform;

const x = {
    name: "X",
    previewHost: "vxtwitter.com",
} satisfies Platform;

const instagram = {
    name: "Instagram",
    previewHost: "kkinstagram.com",
} satisfies Platform;

const platforms = new Collection<string, Platform>([
    ["reddit.com", reddit],
    ["tiktok.com", tiktok],
    ["x.com", x],
    ["twitter.com", x],
    ["instagram.com", instagram],
    ["instagr.am", instagram],
]);

const loginPathPattern = /^\/(accounts\/)?login/;

const webProtocols = ["http:", "https:"];

const browserUserAgent =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36";

const requestTimeout = 10_000;

function findPlatform(url: URL) {
    const domain = url.hostname.toLowerCase().split(".").slice(-2).join(".");

    return platforms.get(domain);
}

export function parsePostURL(link: string): Result<{ url: URL; platform: Platform }> {
    const url = URL.parse(link.trim());
    if (!url || !webProtocols.includes(url.protocol)) {
        return fail("Informe um link válido começando com http:// ou https://");
    }

    const platform = findPlatform(url);
    if (!platform) {
        return fail("Só funciona com links do Reddit, X, TikTok ou Instagram.");
    }

    return { success: true, url, platform };
}

async function followRedirects(url: URL): Promise<URL> {
    const response = await fetch(url, {
        headers: {
            "User-Agent": browserUserAgent,
        },
        signal: AbortSignal.timeout(requestTimeout),
    }).catch(() => null);

    if (!response) return url;

    await response.body?.cancel();

    const redirected = new URL(response.url);

    const isLoginPage = loginPathPattern.test(redirected.pathname);

    return findPlatform(redirected) && !isLoginPage ? redirected : url;
}

export async function createPreviewLink(url: URL, platform: Platform): Promise<PreviewLink> {
    const canonical = await followRedirects(url);

    const { name, previewHost } = findPlatform(canonical) ?? platform;

    const preview = new URL(canonical.pathname, `https://${previewHost}`);

    return { platform: name, url: preview.href };
}
