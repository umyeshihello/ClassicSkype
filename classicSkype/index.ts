/*
 * Vencord, a Discord client mod
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import definePlugin from "@utils/types";
import { NavigationRouter, PresenceStore, PrivateChannelSortStore, SettingsRouter, UserStore } from "@webpack/common";

import managedStyle from "./style.css?managed";

let panel: HTMLElement | undefined;
let observer: MutationObserver | undefined;

function mount() {
    if (panel?.isConnected) return;
    const sidebar = document.querySelector('[class*="sidebarList_"]');
    const user = UserStore.getCurrentUser();
    if (!sidebar || !user) return;

    panel = document.createElement("section");
    panel.id = "vc-classic-skype";
    panel.innerHTML = `
        <button class="sk-profile" title="Open User Settings">
            <img width="48" height="48" alt="">
            <span><strong></strong><small></small></span>
        </button>
        <nav aria-label="Skype shortcuts">
            <button>Contacts</button>
            <button title="Open the latest direct conversation">Recent</button>
        </nav>`;
    const [profile, contacts, recent] = panel.querySelectorAll("button");
    profile.onclick = () => SettingsRouter.openUserSettings();
    contacts.onclick = () => NavigationRouter.transitionTo("/channels/@me");
    recent.onclick = () => NavigationRouter.transitionToGuild("@me", PrivateChannelSortStore.getPrivateChannelIds()[0]);
    sidebar.prepend(panel);
    updateProfile();
}

function updateProfile() {
    const user = UserStore.getCurrentUser();
    if (!user) {
        panel?.remove();
        panel = undefined;
        return;
    }
    if (!panel) return;
    const status = PresenceStore.getStatus(user.id) || "offline";
    const name = user.globalName || user.username;
    const avatar = user.getAvatarURL(undefined, 64);
    const key = JSON.stringify([name, avatar, status]);
    if (panel.dataset.profile === key) return;
    panel.dataset.profile = key;
    panel.dataset.status = status;
    panel.querySelector("img")!.src = avatar;
    panel.querySelector("strong")!.textContent = name;
    panel.querySelector("small")!.textContent = status === "dnd" ? "Do not disturb" : status;
}

export default definePlugin({
    name: "ClassicSkype",
    description: "Brings the blue and white Skype desktop layout, contact shortcuts and chat bubbles to Discord.",
    authors: [{ name: "ClassicSkype", id: 0n }],
    dependencies: ["ThemeAttributes"],
    managedStyle,
    enabledByDefault: true,

    start() {
        observer = new MutationObserver(mount);
        observer.observe(document.body, { childList: true, subtree: true });
        UserStore.addChangeListener(updateProfile);
        PresenceStore.addChangeListener(updateProfile);
        mount();
    },

    stop() {
        observer?.disconnect();
        UserStore.removeChangeListener(updateProfile);
        PresenceStore.removeChangeListener(updateProfile);
        panel?.remove();
        panel = undefined;
    }
});
