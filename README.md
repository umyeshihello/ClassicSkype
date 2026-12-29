# ClassicSkype

A Vencord userplugin that turns Discord into Skype 7 for Windows. The layout, colors and measurements follow [this Skype 7.0 screenshot](https://media.betanews.com/uploads/2014/12/skype7.png).

![One-to-one chat](docs/chat.png)

| Contacts and menu bar | Group chat | Server |
|---|---|---|
| ![Contacts tab with the Contacts menu open](docs/contacts.png) | ![Group chat](docs/group-chat.png) | ![Server channels](docs/server.png) |

These are captures of the running plugin. All names, avatars, servers and messages in them are placeholders.

- **Window:** blue Windows 8 frame, "Skype™" title and a working Skype / Contacts / Conversation / Call / View / Tools / Help menu bar.
- **Contact list:** cloud artwork, search, Home, and **Contacts**, **Recent** and **Groups** tabs. Recent is grouped by Today, Yesterday and so on.
- **Groups:** your Discord servers. Opening one lists its channels, and **All groups** goes back.
- **Conversations:** large header with round video, call and add buttons, full-width blue bubbles, your own messages on the right, times in their own column, paperclip and send buttons.
- **Rest of Discord:** settings, menus and popouts use Discord's light theme with Skype's colors. Your saved theme is not changed.

Click your own name to open settings, or a contact's name in the header to open their profile. Mute, deafen and hang up are in the **Call** menu. Use the arrow keys to move between menus and tabs.

## Options

| Option | Default | Effect |
|---|---|---|
| Window frame | On | Draws the blue Windows 8 frame |
| Server rail | Off | Also shows Discord's server icons on the left |
| Discord buttons | Off | Shows the Gift and Apps buttons in the message box |
| Profile panel | Off | Allows Discord's profile panel next to one-to-one chats |

## Install in a Vencord source checkout

1. Copy the entire `classicSkype` folder to `src/userplugins/classicSkype`, replacing any older copy.
2. Run `pnpm install --frozen-lockfile` and `pnpm build --dev` from the Vencord root.
3. Close Discord, run `pnpm inject`, and select the Discord installation. Keep the checkout in place.
4. Restart Discord. ClassicSkype is enabled by default and can be turned off in Vencord's Plugins settings.

## Notes

- Tested live in Firefox with Vencord Web on revision `39263b0`. Not tested signed in on the desktop client, or during a call.
- The bubble layout needs Discord's default (Cozy) message display. Compact mode keeps its own layout.
- The large call buttons and most Conversation and Call menu entries are matched by their English labels. In other languages the buttons are smaller and those entries are greyed out.
- Skype's font, Segoe UI, comes with Windows. Elsewhere, install [Selawik](https://github.com/microsoft/Selawik) for the closest match.
- Discord updates can change the class names this relies on.
