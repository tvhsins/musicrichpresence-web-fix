# MusicRichPresence-web-fix

[`MusicRichPresence`](https://vencord.dev/plugins/MusicRichPresence/) on Vencord / Equicord web gets blocked by Discord's CSP (desktop clients patch it, browser extensions usually don't). I didn't wanna install a whole header-stripping extension just for this so i made a userscript instead.

it hooks `fetch` on `discord.com` and routes `api.listenbrainz.org`, `musicbrainz.org`, `coverartarchive.org`, and `ws.audioscrobbler.com` through `GM_xmlhttpRequest`. everything else uses normal `fetch`.

## install
1. get Tampermonkey
2. [install](https://raw.githubusercontent.com/tvhsins/musicrichpresence-web-fix/main/musicrichpresence-web-fix.user.js)
3. `Ctrl+Shift+R` on Discord

tested on Zen (Firefox), should work on Chrome too. if you self-host ListenBrainz add your domain to `HOSTS` and `@connect`.

*(also if it still doesn't show up check Discord settings -> Activity Privacy -> Share your detected activities with others)*
