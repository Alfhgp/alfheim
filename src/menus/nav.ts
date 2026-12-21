import { icon, type IconInfo } from "#functions";
import { createRow } from "@magicyan/discord";
import { ButtonBuilder, ButtonStyle } from "discord.js";

interface NavLocation {
    label: string;
    emoji: IconInfo;
}

export function createNav(backCustomId: string, { label, emoji }: NavLocation) {
    const style = ButtonStyle.Secondary;

    return createRow(
        new ButtonBuilder({ customId: backCustomId, emoji: icon.arrowl, style }),
        new ButtonBuilder({ customId: "/display/button", label, emoji, style, disabled: true }),
    );
}

interface PaginationProps {
    page: number;
    totalPages: number;
    customId(target: string): string;
}

export function createPagination({ page, totalPages, customId }: PaginationProps) {
    const lastPage = totalPages - 1;

    const pageButton = (target: string, emoji: IconInfo, disabled: boolean) =>
        new ButtonBuilder({ customId: customId(target), emoji, disabled, style: ButtonStyle.Secondary });

    return createRow(
        pageButton("00", icon.left, page === 0),
        pageButton(`${page - 1}`, icon.arrowl, page === 0),
        pageButton(`${page + 1}`, icon.arrowr, page === lastPage),
        pageButton(`0${lastPage}`, icon.right, page === lastPage),
    );
}
