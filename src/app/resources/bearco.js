// The $BEARCO experiment: the token, and what its stream panel says when there is no stream.
// A file of its own, not part of config.js, content.js or index.ts: the stream panel runs in the browser and imports
// this file, and whatever such a file imports, every visitor can load. Those files hold every page's texts, and the
// rest of the site doesn't mention the token.

const bearco = {
    tokenAddress: 'FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump',
    pumpFunUrl: 'https://pump.fun/coin/FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump',
    livestreamEmbed: 'https://pump.fun/coin/FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump',
    // Direct OBS streaming config (Livepeer)
    // Set these env vars to enable HD streaming directly from OBS
    // LIVEPEER_API_KEY - Your Livepeer Studio API key
    // LIVEPEER_STREAM_ID - Your stream ID from Livepeer
    // LIVEPEER_PLAYBACK_ID - Your playback ID from Livepeer
    directStream: {
        enabled: process.env.NEXT_PUBLIC_DIRECT_STREAM_ENABLED === 'true',
        provider: 'livepeer', // 'livepeer' | 'mux' | 'custom'
    },
}

const livestream = {
    offline: `We're not streaming right now, but we plan to come back.`,
    unknown: `We couldn't check whether the stream is on. Have a look on pump.fun.`
}

export { bearco, livestream };
