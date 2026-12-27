import { defineConfig } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
    ...nextVitals,
    {
        rules: {
            // The site's texts are full of apostrophes and quotation marks.
            'react/no-unescaped-entities': ['error', { forbid: ['>', '}'] }],

            // These came with Next.js 16. They prepare code for React's compiler, which this site doesn't use.
            // Some components here break them and work well, so they only warn.
            'react-hooks/immutability': 'warn',
            'react-hooks/refs': 'warn',
            'react-hooks/set-state-in-effect': 'warn',
        },
    },
]);
