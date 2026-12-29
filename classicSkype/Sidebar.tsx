/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { Channel, Guild, User } from "@vencord/discord-types";
import { findByPropsLazy } from "@webpack";
import { ChannelActionCreators, ChannelStore, ContextMenuApi, GuildReadStateStore, GuildStore, Menu, NavigationRouter, PresenceStore, PrivateChannelSortStore, ReadStateStore, RelationshipStore, SelectedChannelStore, SelectedGuildStore, SettingsRouter, SnowflakeUtils, SortedGuildStore, useEffect, UserStore, useState } from "@webpack/common";

import { AddContactIcon, Clouds, HomeIcon, SearchIcon } from "./icons";
import { getTab, setTab, Tab, useTab } from "./tabs";
import { ChannelAvatar, channelName, dropMenu, GuildAvatar, moveFocus, openHome, pick, recipients, STATUS_NAMES, UserAvatar, userName, useStores } from "./utils";

const UserMenu = findByPropsLazy("handleUserContextMenu");

const TABS: [Tab, string][] = [["contacts", "Contacts"], ["recent", "Recent"], ["groups", "Groups"]];

/** Opens Discord's own context menu for a row, by handing the click to the native element it stands in for. */
function nativeMenu(event: React.MouseEvent, selector: string, fallback?: () => void) {
    event.preventDefault();
    const target = document.querySelector(selector);
    if (!target) return fallback?.();
    target.dispatchEvent(new MouseEvent("contextmenu", {
        bubbles: true, cancelable: true, button: 2, clientX: event.clientX, clientY: event.clientY
    }));
}

function Row({ avatar, name, detail, selected, unread, count, onClick, onContextMenu }: {
    avatar: React.ReactNode;
    name: string;
    detail?: string;
    selected?: boolean;
    unread?: boolean;
    count?: number;
    onClick(): void;
    onContextMenu?(e: React.MouseEvent): void;
}) {
    return (
        <button
            className="sk-row"
            aria-current={selected ? "page" : undefined}
            data-unread={unread || undefined}
            onClick={onClick}
            onContextMenu={onContextMenu}
        >
            {avatar}
            <span className="sk-row-text"><span title={name}>{name}</span>{detail && <small title={detail}>{detail}</small>}</span>
            {count ? <b>{count}<span className="sk-hidden"> {count === 1 ? "mention" : "mentions"}</span></b>
                : unread && <span className="sk-hidden">Unread</span>}
        </button>
    );
}

const Empty = ({ text, action, onClick }: { text: string; action: string; onClick(): void; }) =>
    <><p>{text}</p><button className="sk-link" onClick={onClick}>{action}</button></>;

function ChannelRow({ channel }: { channel: Channel; }) {
    const [user] = recipients(channel);
    return (
        <Row
            avatar={<ChannelAvatar channel={channel} />}
            name={channelName(channel)}
            selected={SelectedChannelStore.getChannelId() === channel.id}
            unread={ReadStateStore.hasUnread(channel.id)}
            count={ReadStateStore.getMentionCount(channel.id)}
            onClick={() => NavigationRouter.transitionTo(`/channels/@me/${channel.id}`)}
            onContextMenu={e => nativeMenu(e, `[class*="privateChannels_"] a[href="/channels/@me/${channel.id}"]`,
                () => channel.isDM() && user && UserMenu.handleUserContextMenu(user, channel.id, undefined, e))}
        />
    );
}

function ContactRow({ user }: { user: User; }) {
    const mood = PresenceStore.getActivities(user.id).find(a => a.type === 4)?.state;
    return (
        <Row
            avatar={<UserAvatar user={user} named />}
            name={userName(user)}
            detail={mood}
            selected={SelectedChannelStore.getChannelId() === ChannelStore.getDMFromUserId(user.id)}
            onClick={() => ChannelActionCreators.openPrivateChannel({ recipientIds: [user.id] })}
            onContextMenu={e => {
                e.preventDefault();
                UserMenu.handleUserContextMenu(user, undefined, undefined, e);
            }}
        />
    );
}

function GuildRow({ guild, onOpen }: { guild: Guild; onOpen(): void; }) {
    return (
        <Row
            avatar={<GuildAvatar guild={guild} />}
            name={guild.name}
            selected={SelectedGuildStore.getGuildId() === guild.id}
            unread={GuildReadStateStore.hasUnread(guild.id)}
            count={GuildReadStateStore.getMentionCount(guild.id)}
            onClick={() => {
                onOpen();
                if (SelectedGuildStore.getGuildId() !== guild.id) NavigationRouter.transitionToGuild(guild.id);
            }}
            onContextMenu={e => nativeMenu(e, `[data-list-item-id="guildsnav___${guild.id}"]`)}
        />
    );
}

const DAY = 86_400_000;
const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

function ageLabel(time: number) {
    const days = Math.round((startOfDay(Date.now()) - startOfDay(time)) / DAY);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return new Date(time).toLocaleDateString([], { weekday: "long" });
    return days < 31 ? "Older than a week" : "Older than a month";
}

function Recent({ channels }: { channels: Channel[]; }) {
    let previous: string;
    return <>
        {channels.map(channel => {
            const label = ageLabel(SnowflakeUtils.extractTimestamp(ReadStateStore.lastMessageId(channel.id) || channel.lastMessageId || channel.id));
            const heading = label !== previous && <h3>{label}</h3>;
            previous = label;
            return <div key={channel.id}>{heading}<ChannelRow channel={channel} /></div>;
        })}
        {!channels.length && <Empty text="Your latest conversations will show up here." action="Show contacts" onClick={() => setTab("contacts")} />}
    </>;
}

const isOnline = (user: User) => !["offline", "invisible"].includes(PresenceStore.getStatus(user.id) || "offline");

export function Sidebar() {
    useStores(() => [
        UserStore, PresenceStore, RelationshipStore, ChannelStore, PrivateChannelSortStore, ReadStateStore,
        GuildStore, GuildReadStateStore, SortedGuildStore, SelectedChannelStore, SelectedGuildStore
    ]);
    const tab = useTab();
    const [query, setQuery] = useState("");
    const [onlineOnly, setOnlineOnly] = useState(false);
    const [allGroups, setAllGroups] = useState(false);

    // Follow navigation that happens elsewhere, such as links and the quick switcher.
    const guildId = SelectedGuildStore.getGuildId();
    const channelId = SelectedChannelStore.getChannelId();
    useEffect(() => {
        if (guildId) {
            setTab("groups");
            setAllGroups(false);
        } else if (channelId && getTab() === "groups") setTab("recent");
    }, [guildId, guildId ? null : channelId]);

    const me = UserStore.getCurrentUser();
    if (!me) return null;

    const matches = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase());
    const searching = !!query.trim();
    const channels = PrivateChannelSortStore.getPrivateChannelIds().map(id => ChannelStore.getChannel(id)).filter(Boolean);
    const contacts = RelationshipStore.getFriendIDs().map(id => UserStore.getUser(id)).filter(Boolean)
        .sort((a, b) => +isOnline(b) - +isOnline(a) || userName(a).localeCompare(userName(b)));
    const guilds = SortedGuildStore.getFlattenedGuildIds().map(id => GuildStore.getGuild(id)).filter(Boolean);
    const guild = GuildStore.getGuild(guildId!);
    const showChannels = tab === "groups" && !!guild && !allGroups && !searching;

    const unread: Partial<Record<Tab, boolean>> = {
        recent: channels.some(c => ReadStateStore.getMentionCount(c.id) > 0),
        groups: guilds.some(g => GuildReadStateStore.getMentionCount(g.id) > 0)
    };
    const status = PresenceStore.getStatus(me.id) || "offline";
    const guildRows = (list: Guild[]) => list.map(g => <GuildRow key={g.id} guild={g} onOpen={() => {
        setQuery("");
        setAllGroups(false);
        setTab("groups");
    }} />);

    const openFilter = (e: React.MouseEvent<HTMLElement>) => dropMenu(e, () => (
        <Menu.Menu navId="sk-filter" onClose={ContextMenuApi.closeContextMenu} aria-label="Show contacts">
            <Menu.MenuRadioItem id="sk-all" group="sk-filter" label="All" checked={!onlineOnly} action={pick(() => setOnlineOnly(false))} />
            <Menu.MenuRadioItem id="sk-online" group="sk-filter" label="Online" checked={onlineOnly} action={pick(() => setOnlineOnly(true))} />
        </Menu.Menu>
    ));

    function content() {
        if (searching) {
            const people = contacts.filter(u => matches(userName(u)) || matches(u.username));
            const chats = channels.filter(c => !c.isDM() && matches(channelName(c)));
            const groups = guilds.filter(g => matches(g.name));
            return <>
                {!!people.length && <h3>Contacts</h3>}{people.map(u => <ContactRow key={u.id} user={u} />)}
                {!!chats.length && <h3>Conversations</h3>}{chats.map(c => <ChannelRow key={c.id} channel={c} />)}
                {!!groups.length && <h3>Groups</h3>}{guildRows(groups)}
                {!people.length && !chats.length && !groups.length && <Empty text={`No results for "${query.trim()}".`} action="Clear search" onClick={() => setQuery("")} />}
            </>;
        }
        if (tab === "contacts") {
            const list = onlineOnly ? contacts.filter(isOnline) : contacts;
            return <>
                {list.map(u => <ContactRow key={u.id} user={u} />)}
                {!list.length && (onlineOnly
                    ? <Empty text="None of your contacts are online." action="Show all contacts" onClick={() => setOnlineOnly(false)} />
                    : <Empty text="Contacts are people you can message and call." action="Add contact" onClick={() => openHome("ADD_FRIEND")} />)}
            </>;
        }
        if (tab === "recent") return <Recent channels={channels} />;
        return <>
            {guildRows(guilds)}
            <button className="sk-link" onClick={() => document.querySelector<HTMLElement>('[data-list-item-id="guildsnav___create-join-button"]')?.click()}>
                Create or join a group
            </button>
        </>;
    }

    return (
        <div className="sk-sidebar" data-channels={showChannels || undefined}>
            <Clouds />
            <button className="sk-me" title="Settings" onClick={() => SettingsRouter.openUserSettings()}>
                <UserAvatar user={me} />
                <span className="sk-row-text"><span>{userName(me)}</span><small>{STATUS_NAMES[status] ?? status}</small></span>
            </button>
            <label className="sk-search">
                <SearchIcon />
                <input value={query} placeholder="Search" aria-label="Search contacts and groups"
                    onChange={e => setQuery(e.currentTarget.value)}
                    onKeyDown={e => e.key === "Escape" && setQuery("")} />
            </label>
            <button className="sk-nav" onClick={() => openHome()}><HomeIcon />Home</button>
            <button className="sk-nav" onClick={() => openHome("ADD_FRIEND")}><AddContactIcon />Add contact</button>
            <div className="sk-tabs" role="tablist" aria-label="Contact list" onKeyDown={e => moveFocus(e, button => button.click())}>
                {TABS.map(([id, label]) => (
                    <button key={id} id={`sk-tab-${id}`} role="tab" aria-selected={tab === id} aria-controls={showChannels ? undefined : "sk-list"} tabIndex={tab === id ? 0 : -1} data-unread={unread[id] || undefined} onClick={() => {
                        setQuery("");
                        if (id === "groups" && tab === "groups") setAllGroups(true);
                        setTab(id);
                    }}>{label}{unread[id] && <span className="sk-hidden">, unread mentions</span>}</button>
                ))}
            </div>
            {showChannels
                ? <button className="sk-link sk-back" onClick={() => setAllGroups(true)}>‹ All groups</button>
                : (
                    <div className="sk-list" id="sk-list" role="tabpanel" aria-labelledby={`sk-tab-${tab}`}>
                        {tab === "contacts" && !searching && (
                            <button className="sk-filter" aria-haspopup="menu" aria-label={`Show: ${onlineOnly ? "Online" : "All"}`} onClick={openFilter}>
                                {onlineOnly ? "Online" : "All"}
                            </button>
                        )}
                        {content()}
                    </div>
                )}
        </div>
    );
}
