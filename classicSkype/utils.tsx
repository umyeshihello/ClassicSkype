/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { Channel, FluxStore, Guild, User } from "@vencord/discord-types";
import { ContextMenuApi, FluxDispatcher, IconUtils, NavigationRouter, PresenceStore, RelationshipStore, useEffect, UserStore, useState } from "@webpack/common";

import { GroupIcon, StatusIcon } from "./icons";

export const STATUS_NAMES: Record<string, string> = {
    online: "Online",
    streaming: "Online",
    idle: "Away",
    dnd: "Do Not Disturb",
    invisible: "Invisible",
    offline: "Offline"
};

const FLAGS = ["frame", "rail", "discord-buttons", "profile-panel", "dm", "in-call"] as const;

/** Flags the stylesheet reads from <html>. Attributes, because Discord rewrites the class list there. */
export const setFlag = (flag: typeof FLAGS[number], on: boolean) =>
    document.documentElement.toggleAttribute(`data-sk-${flag}`, on);
export const clearFlags = () => FLAGS.forEach(flag => setFlag(flag, false));

/** Rerenders when any store changes. Bursts are merged, as presences can update many times a second. */
export function useStores(getStores: () => FluxStore[]) {
    const [, update] = useState(0);
    useEffect(() => {
        const stores = getStores();
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onChange = () => {
            timer ??= setTimeout(() => {
                timer = undefined;
                update(n => n + 1);
            }, 50);
        };
        stores.forEach(s => s.addChangeListener(onChange));
        return () => {
            clearTimeout(timer);
            stores.forEach(s => s.removeChangeListener(onChange));
        };
    }, []);
}

export const userName = (user: User) =>
    RelationshipStore.getNickname(user.id) || (user as any).globalName || user.username;

export const recipients = (channel: Channel) =>
    channel.recipients.map(id => UserStore.getUser(id)).filter(Boolean);

export const channelName = (channel: Channel) =>
    channel.name || recipients(channel).map(userName).join(", ") || "Unnamed conversation";

export function openHome(section = "ONLINE") {
    NavigationRouter.transitionTo("/channels/@me");
    FluxDispatcher.dispatch({ type: "FRIENDS_SET_SECTION", section } as any);
}

/** Arrow, Home and End keys for a row of buttons where only one is in the tab order. */
export function moveFocus(event: React.KeyboardEvent<HTMLElement>, onFocus?: (button: HTMLButtonElement) => void) {
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = {
        ArrowRight: (index + 1) % buttons.length,
        ArrowLeft: (index - 1 + buttons.length) % buttons.length,
        Home: 0,
        End: buttons.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    buttons[next].focus();
    onFocus?.(buttons[next]);
}

/** Drops a Discord menu from a button rather than from the pointer, and gives focus back when it closes. */
export function dropMenu(event: React.UIEvent<HTMLElement>, render: () => React.ReactElement, onClose?: () => void) {
    const button = event.currentTarget;
    const { left, bottom } = button.getBoundingClientRect();
    const at = Object.create(event, {
        clientX: { value: left }, clientY: { value: bottom }, pageX: { value: left }, pageY: { value: bottom }
    });
    ContextMenuApi.openContextMenu(at, render, {
        onClose() {
            onClose?.();
            setTimeout(() => {
                if (!document.activeElement || document.activeElement === document.body) button.focus();
            });
        }
    } as any);
}

/** Discord keeps menus open after picking a radio item, which would leave ours showing the old choice. */
export const pick = (action: () => void) => () => {
    ContextMenuApi.closeContextMenu();
    action();
};

export const openQuickSwitcher = () =>
    FluxDispatcher.dispatch({ type: "QUICKSWITCHER_SHOW", query: "", queryMode: null } as any);

/** Pass `named` where the status is not also written next to the picture. */
export function UserAvatar({ user, size = 40, named }: { user: User; size?: number; named?: boolean; }) {
    const status = PresenceStore.getStatus(user.id) || "offline";
    return (
        <span className="sk-avatar" style={{ width: size, height: size }}>
            <img src={user.getAvatarURL(undefined, size * 2)} alt="" />
            <StatusIcon status={status} size={size > 48 ? 18 : 14} label={named ? STATUS_NAMES[status] : undefined} />
        </span>
    );
}

export function ChannelAvatar({ channel, size = 40 }: { channel: Channel; size?: number; }) {
    const [user] = recipients(channel);
    if (channel.isDM() && user) return <UserAvatar user={user} size={size} named />;

    const src = channel.icon && IconUtils.getChannelIconURL({ id: channel.id, icon: channel.icon, size: size * 2 } as any);
    return (
        <span className="sk-avatar" style={{ width: size, height: size }}>
            {src ? <img src={src} alt="" /> : <GroupIcon />}
        </span>
    );
}

export function GuildAvatar({ guild, size = 40 }: { guild: Guild; size?: number; }) {
    const src = guild.icon && IconUtils.getGuildIconURL({ id: guild.id, icon: guild.icon, size: size * 2 } as any);
    return (
        <span className="sk-avatar" style={{ width: size, height: size }}>
            {src ? <img src={src} alt="" /> : <GroupIcon />}
        </span>
    );
}
