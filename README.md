# ClassicSkype

A Vencord userplugin that turns Discord into Skype 7 for Windows. There is also a [CSS-only theme](#css-only-theme) that needs no custom build. The layout, colors and measurements follow [this Skype 7.0 screenshot](https://media.betanews.com/uploads/2014/12/skype7.png).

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

## Plugin options

| Option | Default | Effect |
|---|---|---|
| Window frame | On | Draws the blue Windows 8 frame |
| Server rail | Off | Also shows Discord's server icons on the left |
| Discord buttons | Off | Shows the Gift and Apps buttons in the message box |
| Profile panel | Off | Allows Discord's profile panel next to one-to-one chats |

## Install the plugin in a Vencord source checkout

1. Copy the entire `classicSkype` folder to `src/userplugins/classicSkype`, replacing any older copy.
2. Run `pnpm install --frozen-lockfile` and `pnpm build --dev` from the Vencord root.
3. Close Discord, run `pnpm inject`, and select the Discord installation. Keep the checkout in place.
4. Restart Discord. ClassicSkype is enabled by default and can be turned off in Vencord's Plugins settings.

## CSS-only theme

The same look as a plain theme, for a normal Vencord install with no custom build. Turn the plugin off if you use this. There are two versions that look the same, so enable only one:

- [`ClassicSkype.v2.theme.css`](ClassicSkype.v2.theme.css) (recommended) is much lighter on the browser. It relies more on Discord's exact class names, so a Discord update is more likely to break it.
- [`ClassicSkype.theme.css`](ClassicSkype.theme.css) is the slower original. Use it if an update breaks v2.

1. In Discord, open Settings > Vencord > Themes, go to the online themes tab, and add this link:
   ```
   https://raw.githubusercontent.com/umyeshihello/ClassicSkype/main/ClassicSkype.v2.theme.css
   ```
   Or download the file, put it in the themes folder, and enable it there.
2. Turn on Vencord's built-in **ThemeAttributes** plugin. Without it, your own messages stay on the left.
3. Set Discord to its Light theme for the closest match. Dark works, with small differences.

Point at **Groups**, or click **All groups** in a server, to list your servers. Point at your own name for mute, deafen and settings.

What CSS cannot do:

- The menu bar and send arrow are only drawn, so they do nothing when clicked. Enter sends.
- There is no Contacts list in the sidebar, no Today / Yesterday headings in Recent, and no mention counts next to one-to-one chats.
- Servers do not show a participant count. Group chats do, with Discord in English.

The original has been compared with the plugin, and v2 with the original, on mock pages built from Discord's stylesheets, not in a signed-in client. Both files include a subset of [Selawik](https://github.com/microsoft/Selawik), Copyright 2015 Microsoft Corporation, under the [SIL Open Font License 1.1](https://scripts.sil.org/OFL).

## Plugin notes

- Tested live in Firefox with Vencord Web on revision `39263b0`. Not tested signed in on the desktop client, or during a call.
- The bubble layout needs Discord's default (Cozy) message display. Compact mode keeps its own layout.
- The large call buttons and most Conversation and Call menu entries are matched by their English labels. In other languages the buttons are smaller and those entries are greyed out.
- Skype's font, Segoe UI, comes with Windows. Elsewhere, install [Selawik](https://github.com/microsoft/Selawik) for the closest match.
- Discord updates can change the class names this relies on.
