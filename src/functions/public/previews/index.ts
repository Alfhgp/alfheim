import { createPreviewLink, parsePostURL } from "./links.js";

export type { PreviewLink } from "./links.js";

export const previews = {
    parse: parsePostURL,
    create: createPreviewLink,
};
