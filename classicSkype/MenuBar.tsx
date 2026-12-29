/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getUserSettingLazy } from "@api/UserSettings";
import { findByPropsLazy } from "@webpack";
import { ContextMenuApi, MediaEngineStore, Menu, NavigationRouter, openUserProfileModal, PresenceStore, SelectedChannelStore, SettingsRouter, useEffect, UserStore, useState } from "@webpack/common";

import { SkypeIcon } from "./icons";
import { setTab } from "./tabs";
import { dropMenu, moveFocus, openHome, openQuickSwitcher, pick, setFlag, STATUS_NAMES, useStores } from "./utils";

const StatusSetting = getUserSettingLazy<string>("status", "status")!;
const VoiceActions = findByPropsLazy("toggleSelfMute", "toggleSelfDeaf");
const ChannelActions = findByPropsLazy("selectVoiceChannel", "selectChannel");

type Item = [label: string, action: () => void, disabled?: boolean] | null;

const toolbarButton = (label: string) =>
    document.querySelector<HTMLElement>(`[class*="page_"] [class*="toolbar_"] [aria-label*="${label}" i]`);
/** Runs one of the native conversation buttons, and greys the entry out where Discord doesn't offer it. */
const native = (label: string, target: string): Item => [label, () => toolbarButton(target)?.click(), !toolbarButton(target)];

const MENUS: Record<string, () => Item[]> = {
    Skype: () => [
        ["View My Profile", () => openUserProfileModal({ userId: UserStore.getCurrentUser().id } as any)],
        ["Account Settings...", () => SettingsRouter.openUserSettings()]
    ],
    Contacts: () => [
        ["Add Contact...", () => openHome("ADD_FRIEND")],
        ["Contact Requests", () => openHome("PENDING")],
        null,
        ["Show Contacts", () => setTab("contacts")],
        ["Show Groups", () => setTab("groups")],
        null,
        ["Search...", openQuickSwitcher]
    ],
    Conversation: () => [
        native("Pinned Messages", "Pinned Messages"),
        native("Threads", "Threads"),
        native("Notification Settings", "Notification Settings"),
        native("Participants", "Member List")
    ],
    Call: () => [
        native("Call", "Voice Call"),
        native("Video Call", "Video Call"),
        null,
        [MediaEngineStore.isSelfMute() ? "Unmute Microphone" : "Mute Microphone", () => VoiceActions.toggleSelfMute()],
        [MediaEngineStore.isSelfDeaf() ? "Unmute Speakers" : "Mute Speakers", () => VoiceActions.toggleSelfDeaf()],
        null,
        ["Hang Up", () => ChannelActions.selectVoiceChannel(null), !SelectedChannelStore.getVoiceChannelId()]
    ],
    View: () => [
        ["Skype Home", () => openHome()],
        ["Contacts", () => setTab("contacts")],
        ["Recent", () => setTab("recent")],
        ["Groups", () => setTab("groups")],
        null,
        ["Back", () => NavigationRouter.back()],
        ["Forward", () => NavigationRouter.forward()]
    ],
    Tools: () => [["Options...", () => SettingsRouter.openUserSettings()]],
    Help: () => [["Discord Help Center", () => window.open("https://support.discord.com", "_blank", "noopener")]]
};

function openMenu(event: React.UIEvent<HTMLElement>, name: string, onClose: () => void) {
    const groups: Item[][] = [[]];
    for (const item of MENUS[name]()) item ? groups.at(-1)!.push(item) : groups.push([]);

    dropMenu(event, () => (
        <Menu.Menu navId="sk-menu" onClose={ContextMenuApi.closeContextMenu} aria-label={name}>
            {name === "Skype" && (
                <Menu.MenuItem id="sk-online-status" label="Online Status">
                    {["online", "idle", "dnd", "invisible"].map(status => (
                        <Menu.MenuRadioItem
                            key={status}
                            id={`sk-status-${status}`}
                            group="sk-status"
                            label={STATUS_NAMES[status]}
                            checked={PresenceStore.getStatus(UserStore.getCurrentUser().id) === status}
                            action={pick(() => StatusSetting.updateSetting(status))}
                        />
                    ))}
                </Menu.MenuItem>
            )}
            {groups.map((items, i) => (
                <Menu.MenuGroup key={i}>
                    {items.map(item => {
                        const [label, action, disabled] = item!;
                        return <Menu.MenuItem key={label} id={"sk-" + label.replace(/\W+/g, "-")} label={label} action={action} disabled={disabled} />;
                    })}
                </Menu.MenuGroup>
            ))}
        </Menu.Menu>
    ), onClose);
}

export function MenuBar() {
    useStores(() => [UserStore, SelectedChannelStore]);

    const [focused, setFocused] = useState("Skype");
    const [open, setOpen] = useState<string>();
    const inCall = !!SelectedChannelStore.getVoiceChannelId();
    useEffect(() => {
        setFlag("in-call", inCall);
    }, [inCall]);

    return (
        <>
            <div className="sk-caption"><SkypeIcon /><span>Skype™ - {UserStore.getCurrentUser()?.username}</span></div>
            <div className="sk-menus" role="menubar" aria-label="Skype" onKeyDown={moveFocus}>
                {Object.keys(MENUS).map(name => {
                    const show = (e: React.UIEvent<HTMLElement>) => {
                        setOpen(name);
                        openMenu(e, name, () => setOpen(undefined));
                    };
                    return (
                        <button
                            key={name}
                            role="menuitem"
                            aria-haspopup="menu"
                            aria-expanded={open === name}
                            tabIndex={focused === name ? 0 : -1}
                            onFocus={() => setFocused(name)}
                            onClick={show}
                            onKeyDown={e => {
                                if (e.key !== "ArrowDown") return;
                                e.preventDefault();
                                show(e);
                            }}
                        >{name}</button>
                    );
                })}
            </div>
        </>
    );
}
