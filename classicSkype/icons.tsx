/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Paths rather than elements: React is not loaded yet when plugins are evaluated.
const icon = (size: number, d: string) => () =>
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;

export const SearchIcon = icon(14, "M6.5 1a5.5 5.5 0 1 0 3.2 10l3.6 3.7 1.5-1.5-3.7-3.6A5.5 5.5 0 0 0 6.5 1Zm0 2a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z");
export const HomeIcon = icon(16, "M8 1 0 8.4h2.3V15h4.2v-4.6h3V15h4.2V8.4H16l-2.8-2.6V2h-2v2L8 1Z");
export const AddContactIcon = icon(16, "M6 1.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM0 14c0-3.4 2.4-5.3 6-5.3s6 1.9 6 5.3H0ZM12.2 3h1.6v2.2H16v1.6h-2.2V9h-1.6V6.8H10V5.2h2.2V3Z");
export const GroupIcon = icon(24, "M8 4a2.1 2.1 0 1 1 0 4.2A2.1 2.1 0 0 1 8 4ZM4.2 12.4c0-2.3 1.5-3.5 3.8-3.5s3.8 1.2 3.8 3.5H4.2ZM3.5 5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm9 0a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2ZM.6 11.3c0-1.7 1-2.6 2.9-2.6.4 0 .8 0 1.1.1-.8.7-1.2 1.5-1.3 2.5H.6Zm14.8 0h-2.7c-.1-1-.5-1.8-1.3-2.5.3-.1.7-.1 1.1-.1 1.9 0 2.9.9 2.9 2.6Z");
export const SendIcon = icon(18, "M0 2.2 16 7 2.6 14.5l1.3-5.3L10 7.3 3.5 7 0 2.2Z");
export const SkypeIcon = () => (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#00aff0" stroke="#fff" d="M7 1a6 6 0 0 0-5.2 9A10.3 10.3 0 0 0 14 22.2 6 6 0 0 0 22.2 14 10.3 10.3 0 0 0 10 1.8 6 6 0 0 0 7 1Z" />
        <path fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" d="M15.8 8.7C15 7.2 13.6 6.6 12 6.6c-2 0-3.7.9-3.7 2.5 0 3.5 7.5 1.7 7.5 5.4 0 1.8-1.7 2.9-3.8 2.9-1.9 0-3.4-.8-4-2.4" />
    </svg>
);

/** Skype's round presence badges: green tick, yellow clock, red bar and hollow ring. */
export function StatusIcon({ status, size = 14, label }: { status: string; size?: number; label?: string; }) {
    const away = status === "idle", busy = status === "dnd", online = status === "online" || status === "streaming";
    return (
        <svg className="sk-status" width={size} height={size} viewBox="0 0 14 14" {...label ? { role: "img", "aria-label": label } : { "aria-hidden": true }}>
            <circle cx="7" cy="7" r="7" fill="#fff" />
            <circle cx="7" cy="7" r="5.2" fill={online ? "#7fba00" : away ? "#fcd116" : busy ? "#e81123" : "#fff"}
                stroke={online || away || busy ? "none" : "#7fba00"} strokeWidth="1.2" />
            {online && <path d="m4.5 7.2 1.8 1.7 3.3-3.5" fill="none" stroke="#fff" strokeWidth="1.4" />}
            {away && <path d="M7 4v3.3l2 1.2" fill="none" stroke="#fff" strokeWidth="1.3" />}
            {busy && <path d="M4.5 7h5" stroke="#fff" strokeWidth="1.7" />}
        </svg>
    );
}

/** The sky behind the profile picture, drawn from scratch in the style of Skype 7. */
export const Clouds = () => (
    <svg className="sk-clouds" width="250" height="60" viewBox="0 0 250 60" aria-hidden="true">
        <path fill="#c9effb" d="M0 0h152c-10 4-18 10-24 19L98 42H0Z" />
        <g fill="none" strokeWidth="9">
            <circle cx="35" cy="47" r="41" stroke="#9fe0f7" />
            <circle cx="35" cy="47" r="32" stroke="#5ccbf3" />
            <circle cx="35" cy="47" r="23" stroke="#1bb5f0" />
        </g>
        <g className="sk-cloud">
            <circle cx="3" cy="52" r="19" /><circle cx="35" cy="56" r="24" /><circle cx="86" cy="42" r="35" />
            <circle cx="134" cy="34" r="25" /><path d="M0 48h250v12H0Z" />
        </g>
    </svg>
);
