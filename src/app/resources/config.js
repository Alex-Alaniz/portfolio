// Includes the protocol, no trailing slash: build links as `${baseURL}/path`
const baseURL = 'https://www.alexalaniz.com'

const routes = {
    '/':            true,
    '/about':       true,
    '/work':        true,
    '/experiments': true,
    '/blog':        true,
    '/gallery':     true,
}

// No protected routes needed
const protectedRoutes = {}

// Matches bearified.co. The custom colors are in src/once-ui/tokens/scheme.scss,
// and src/app/theme.scss holds the few changes Once UI has no setting for.
const style = {
    theme:       'dark',         // The only theme these colors are made for
    neutral:     'custom',       // Near-black and gray
    brand:       'custom',       // Orange
    accent:      'custom',       // The same orange: it is the only accent
    solid:       'color',        // Main buttons are orange
    solidStyle:  'flat',         // No gloss
    border:      'square',       // No rounded corners
    surface:     'translucent',  // The grid shows faintly through cards
    transition:  'all'
}

const display = {
    location: true,
    time:     true
}

// BEARCO token details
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

const mailchimp = {
    action: 'https://xyz.us9.list-manage.com/subscribe/post?u=1153ae1b6c4e7092b24e80a33&amp;id=a06b65d8a7&amp;f_id=00b73ee1f0',
    effects: {
        gradient: true,
        dots:     false,
        lines:    true,
    }
}

export { routes, protectedRoutes, style, display, mailchimp, baseURL, bearco };
