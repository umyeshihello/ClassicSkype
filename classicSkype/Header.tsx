/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { ChannelStore, GuildMemberCountStore, GuildStore, openUserProfileModal, PresenceStore, SelectedChannelStore, useLayoutEffect, UserStore } from "@webpack/common";

import { StatusIcon } from "./icons";
import { ChannelAvatar, channelName, GuildAvatar, recipients, setFlag, STATUS_NAMES, UserAvatar, useStores } from "./utils";

const participants = (count: number) => `${count.toLocaleString()} ${count === 1 ? "participant" : "participants"}`;

export function Header() {
    useStores(() => [SelectedChannelStore, ChannelStore, GuildStore, UserStore, PresenceStore, GuildMemberCountStore]);

    const channel = ChannelStore.getChannel(SelectedChannelStore.getChannelId()!);
    const isDM = !!channel?.isDM();

    // One-to-one chats leave out the sender's name, like Skype did.
    useLayoutEffect(() => {
        setFlag("dm", isDM);
    }, [isDM]);

    if (!channel) return null;

    if (channel.isDM()) {
        const [user] = recipients(channel);
        if (!user) return null;
        const status = PresenceStore.getStatus(user.id) || "offline";
        return (
            <button className="sk-peer" title="View profile" onClick={() => openUserProfileModal({ userId: user.id, channelId: channel.id } as any)}>
                <UserAvatar user={user} size={60} />
                <span className="sk-peer-text">
                    <strong title={channelName(channel)}>{channelName(channel)}</strong>
                    <small><StatusIcon status={status} />{STATUS_NAMES[status] ?? status}</small>
                </span>
            </button>
        );
    }

    if (channel.isGroupDM()) return (
        <div className="sk-peer">
            <ChannelAvatar channel={channel} size={60} />
            <span className="sk-peer-text">
                <strong title={channelName(channel)}>{channelName(channel)}</strong>
                <small>{participants(channel.recipients.length + 1)}</small>
            </span>
        </div>
    );

    const guild = GuildStore.getGuild(channel.guild_id);
    if (!guild) return null;
    const count = GuildMemberCountStore.getMemberCount(guild.id);
    const parent = channel.isThread() ? ChannelStore.getChannel(channel.parent_id) : undefined;
    return (
        <div className="sk-peer">
            <GuildAvatar guild={guild} size={60} />
            <span className="sk-peer-text">
                <strong title={channel.name}>{channel.name}</strong>
                <small title={channel.topic || undefined}>
                    {parent ? `${guild.name}, ${parent.name}` : guild.name}
                    {count ? `, ${participants(count)}` : ""}
                </small>
            </span>
        </div>
    );
}
