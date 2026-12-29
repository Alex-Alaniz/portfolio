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

// Pages that ask for a password, for example '/about': true. None does at the moment.
// The password is not in this file: it is PAGE_PASSWORD in the server's settings (.env.example).
//
// In both lists a section's entry covers its pages, and a page's own entry wins: with '/blog': true and
// '/blog/a-post': false here, every post asks for the password but that one. Cards, the data for search engines
// and the sitemap leave out what is switched off or locked.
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

const mailchimp = {
    action: 'https://xyz.us9.list-manage.com/subscribe/post?u=1153ae1b6c4e7092b24e80a33&id=a06b65d8a7&f_id=00b73ee1f0'
}

export { routes, protectedRoutes, style, display, mailchimp, baseURL };
