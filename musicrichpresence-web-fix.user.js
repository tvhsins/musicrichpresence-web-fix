// ==UserScript==
// @name         MusicRichPresence Web Fix
// @namespace    https://github.com/tvhsins/musicrichpresence-web-fix
// @version      1.0.1
// @description  fixes Vencord / Equicord MusicRichPresence fetches getting blocked by Discord web CSP
// @author       tvhsins
// @license      MIT
// @tag          csp
// @tag          discord
// @tag          equicord
// @tag          lastfm
// @tag          listenbrainz
// @tag          musicrichpresence
// @tag          vencord
// @match        https://discord.com/*
// @match        https://ptb.discord.com/*
// @match        https://canary.discord.com/*
// @run-at       document-start
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      api.listenbrainz.org
// @connect      musicbrainz.org
// @connect      coverartarchive.org
// @connect      archive.org
// @connect      *.archive.org
// @connect      ws.audioscrobbler.com
// ==/UserScript==

(function () {
    'use strict';

    const uw = unsafeWindow;
    const origFetch = uw.fetch.bind(uw);

    const HOSTS = new Set([
        'api.listenbrainz.org',
        'musicbrainz.org',
        'coverartarchive.org',
        'ws.audioscrobbler.com',
    ]);

    const toPage = (obj) =>
        typeof cloneInto === 'function' ? cloneInto(obj, uw) : obj;
    const exportFn = (fn) =>
        typeof exportFunction === 'function' ? exportFunction(fn, uw) : fn;

    function getTargetUrl(input) {
        try {
            const raw =
                typeof input === 'string'
                    ? input
                    : input && input.url
                      ? input.url
                      : String(input);
            const url = new URL(raw, uw.location.href);
            return HOSTS.has(url.hostname) ? url.href : null;
        } catch {
            return null;
        }
    }

    function parseHeaders(raw) {
        const out = {};
        if (!raw) return out;
        for (const line of raw.split(/\r?\n/)) {
            const i = line.indexOf(':');
            if (i > 0) {
                const k = line.slice(0, i).trim();
                const v = line.slice(i + 1).trim();
                if (k) out[k] = v;
            }
        }
        return out;
    }

    function extractReqHeaders(h) {
        const out = {};
        if (!h) return out;
        if (typeof h.forEach === 'function') {
            h.forEach((v, k) => (out[k] = v));
        } else if (Array.isArray(h)) {
            for (const [k, v] of h) out[k] = v;
        } else if (typeof h === 'object') {
            for (const k of Object.keys(h)) out[k] = h[k];
        }
        return out;
    }

    function patchedFetch(input, init) {
        const url = getTargetUrl(input);
        if (!url) return origFetch(input, init);

        const method =
            (init && init.method) ||
            (input && typeof input === 'object' && input.method) ||
            'GET';
        const headers = extractReqHeaders(
            (init && init.headers) ||
                (input && typeof input === 'object' && input.headers)
        );

        return new uw.Promise(
            exportFn((resolve, reject) => {
                GM_xmlhttpRequest({
                    method,
                    url,
                    headers,
                    onload(res) {
                        const status = res.status || 200;
                        const body =
                            status === 204 || status === 205 || status === 304
                                ? null
                                : res.responseText;
                        const opts = toPage({
                            status,
                            statusText: res.statusText || '',
                            headers: parseHeaders(res.responseHeaders),
                        });
                        resolve(new uw.Response(body, opts));
                    },
                    onerror() {
                        reject(new uw.TypeError('GM_xmlhttpRequest failed'));
                    },
                    ontimeout() {
                        reject(new uw.TypeError('GM_xmlhttpRequest timed out'));
                    },
                });
            })
        );
    }

    uw.fetch = exportFn(patchedFetch);
})();
