/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import definePlugin, { OptionType } from "@utils/types";
import { createRoot, ThemeStore } from "@webpack/common";
import type { Root } from "react-dom/client";

import { Header } from "./Header";
import { MenuBar } from "./MenuBar";
import { SendButton } from "./SendButton";
import { Sidebar } from "./Sidebar";
import managedStyle from "./style.css?managed";
import { clearFlags, setFlag } from "./utils";

const settings = definePluginSettings({
    windowFrame: {
        type: OptionType.BOOLEAN,
        description: "Draw the blue Windows 8 window frame around the app",
        default: true,
        onChange: applySettings
    },
    serverRail: {
        type: OptionType.BOOLEAN,
        description: "Also show Discord's server icons on the left. Servers are always listed under Groups.",
        default: false,
        onChange: applySettings
    },
    discordButtons: {
        type: OptionType.BOOLEAN,
        description: "Show Discord's Gift and Apps buttons in the message box",
        default: false,
        onChange: applySettings
    },
    profilePanel: {
        type: OptionType.BOOLEAN,
        description: "Allow Discord's profile panel next to one-to-one chats",
        default: false,
        onChange: applySettings
    }
});

function applySettings() {
    setFlag("frame", settings.store.windowFrame);
    setFlag("rail", settings.store.serverRail);
    setFlag("discord-buttons", settings.store.discordButtons);
    setFlag("profile-panel", settings.store.profilePanel);
}

interface Mount {
    id: string;
    parent: string;
    Component: React.ComponentType;
    prepend?: boolean;
    host?: HTMLElement;
    root?: Root;
}

const mounts: Mount[] = [
    { id: "vc-skype-menubar", parent: '[class*="base_"] > [class*="bar_"]', Component: MenuBar },
    { id: "vc-skype-sidebar", parent: '[class*="sidebarList_"]', Component: Sidebar, prepend: true },
    { id: "vc-skype-header", parent: '[class*="page_"] [class*="chat_"] > [class*="subtitleContainer_"]', Component: Header, prepend: true },
    { id: "vc-skype-send", parent: '[class*="page_"] [class*="chat_"] main form [class*="channelBottomBarArea_"]', Component: SendButton }
];

function unmount(mount: Mount) {
    const { root, host } = mount;
    mount.root = mount.host = undefined;
    host?.remove();
    // React complains if a root is unmounted while another one is rendering.
    if (root) setTimeout(() => root.unmount());
}

function mountAll() {
    for (const mount of mounts) {
        if (mount.host?.isConnected) continue;
        unmount(mount);

        const parent = document.querySelector(mount.parent);
        if (!parent) continue;

        const host = mount.host = document.createElement("div");
        host.id = mount.id;
        parent[mount.prepend ? "prepend" : "append"](host);
        mount.root = createRoot(host);
        const Component = ErrorBoundary.wrap(mount.Component, { noop: true });
        mount.root.render(<Component />);
    }
}

let observer: MutationObserver | undefined;
let frame = 0;

export default definePlugin({
    name: "ClassicSkype",
    description: "Turns Discord into Skype 7 for Windows: contact list, cloud header, menu bar, call buttons and blue chat bubbles.",
    tags: ["Appearance", "Customisation"],
    authors: [{ name: "ClassicSkype", id: 0n }],
    dependencies: ["ThemeAttributes", "MessageAccessoriesAPI"],
    settings,
    managedStyle,
    enabledByDefault: true,

    start() {
        applySettings();

        document.querySelectorAll<HTMLElement>(".sk-time").forEach(el => el.hidden = false);

        // Skype 7 only came in white. Shadowing the getter renders all of Discord with its own light theme,
        // without changing the theme saved on the account.
        Object.defineProperty(ThemeStore, "theme", { configurable: true, get: () => "light" });
        ThemeStore.emitChange();

        observer = new MutationObserver(() => {
            if (!frame) frame = requestAnimationFrame(() => {
                frame = 0;
                mountAll();
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
        mountAll();
    },

    stop() {
        observer?.disconnect();
        // Messages already on screen keep their time until Discord next renders them.
        document.querySelectorAll<HTMLElement>(".sk-time").forEach(el => el.hidden = true);
        cancelAnimationFrame(frame);
        frame = 0;
        mounts.forEach(unmount);
        delete (ThemeStore as any).theme;
        ThemeStore.emitChange();
        clearFlags();
    },

    /** Skype lists times in their own column at the right edge of the conversation. */
    renderMessageAccessory({ message }) {
        const date = new Date(message.timestamp as any);
        return (
            <time className="sk-time" dateTime={date.toISOString()} title={date.toLocaleString()}>
                {date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
            </time>
        );
    }
});
