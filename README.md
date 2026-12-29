# ClassicSkype

A Vencord userplugin inspired by Skype 7 for Windows. It adds a blue account panel, a light contact list, and gray and pale blue chat bubbles. Discord's server navigation and native message controls stay available.

Select **Contacts** to open Friends, **Recent** to open the latest direct conversation, or your profile to open User Settings. Use Discord's Cozy message display for bubbles. Compact mode keeps its inline layout.

## Install in a Vencord source checkout

1. Copy the entire `classicSkype` folder to `src/userplugins/classicSkype`.
2. Run `pnpm install --frozen-lockfile` and `pnpm build --dev` from the Vencord root.
3. Close Discord, run `pnpm inject`, and select the Discord installation. Keep the checkout in place.
4. Restart Discord. ClassicSkype and its ThemeAttributes dependency are enabled by default. Toggle ClassicSkype in Vencord's Plugins settings to remove the styling and shortcuts.

## Verification

Built and type-checked with Vencord revision `39263b0`. A local Chromium fixture using Discord styles and simulated stores checked profile text, shortcut destinations, message colors, sidebar replacement and cleanup. Live testing in Firefox with Vencord Web confirmed the profile panel, server and channel labels, selected channel, incoming bubbles and composer. The desktop client loaded Vencord but returned HTTP 403 at sign-in.

Discord updates can change the underlying layout and CSS selectors. The design targets the main chat window. Settings, popovers and other dialogs retain Discord's layout.
