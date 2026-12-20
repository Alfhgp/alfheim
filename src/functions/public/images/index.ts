import { imageKinds, listImages } from "./list.js";

export type { ImageFormat, ImageKind, ProfileImage } from "./list.js";

export const images = {
    kinds: imageKinds,
    list: listImages,
};
