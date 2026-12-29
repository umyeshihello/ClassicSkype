/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useEffect, useState } from "@webpack/common";

export type Tab = "contacts" | "recent" | "groups";

let current: Tab = "recent";
const listeners = new Set<(tab: Tab) => void>();

export function setTab(tab: Tab) {
    current = tab;
    listeners.forEach(f => f(tab));
}

export const getTab = () => current;

export function useTab() {
    const [tab, update] = useState(current);
    useEffect(() => {
        listeners.add(update);
        return () => void listeners.delete(update);
    }, []);
    return tab;
}
