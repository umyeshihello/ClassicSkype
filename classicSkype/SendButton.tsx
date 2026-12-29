/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { SendIcon } from "./icons";

/** Submits through the message box itself, so slash commands, replies and uploads behave as they do with Enter. */
function send(event: React.MouseEvent) {
    const editor = event.currentTarget.closest("form")?.querySelector<HTMLElement>('[role="textbox"]');
    if (!editor) return;
    editor.focus();
    editor.dispatchEvent(new KeyboardEvent("keydown", {
        key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true
    } as KeyboardEventInit));
}

export const SendButton = () => (
    <button type="button" aria-label="Send message" title="Send message" onMouseDown={e => e.preventDefault()} onClick={send}>
        <SendIcon />
    </button>
);
