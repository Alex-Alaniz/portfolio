import { NextResponse } from 'next/server';

const BEARCO_TOKEN = 'FdFUGJSzJXDCZemQbkBwYs3tZEvixyEc8cZfRqJrpump';

// Livepeer config from environment variables
const LIVEPEER_API_KEY = process.env.LIVEPEER_API_KEY;
const LIVEPEER_STREAM_ID = process.env.LIVEPEER_STREAM_ID;
const LIVEPEER_PLAYBACK_ID = process.env.LIVEPEER_PLAYBACK_ID;
const DIRECT_STREAM_ENABLED = process.env.NEXT_PUBLIC_DIRECT_STREAM_ENABLED === 'true';

// pump.fun has no official API for this: it can move or close the address without notice, as it did with the one for a
// single coin. The panel then says that the status is unknown, and the log says why.
const PUMP_FUN_LIVE = 'https://frontend-api-v3.pump.fun/coins/currently-live';

// What the coin is worth
const SOL = 'So11111111111111111111111111111111111111112';
const GECKOTERMINAL = `https://api.geckoterminal.com/api/v2/networks/solana/tokens/multi/${BEARCO_TOKEN},${SOL}`;
const SOLANA = 'https://api.mainnet.solana.com';
const BEARCO_CURVE = '6hRyn3ZBuZKEFkegQb14ZuXZnV2ZZnBSPoDXh1HDSutz'; // pump.fun's account that sells $BEARCO; follows from the token

// Make a new answer for every request. Otherwise Next keeps one, and after a quiet night the first visitor gets it.
export const dynamic = 'force-dynamic';

interface Stream {
    isLive: boolean | null; // null: we couldn't find out, which is not the same as "not live"
    playlistUrl?: string;
    playlistUrlHigh?: string;
    playlistUrlMedium?: string;
    playlistUrlLow?: string;
    viewerCount?: number;
    streamTitle?: string;
    thumbnail?: string;
    marketCap?: number;
    source?: 'livepeer' | 'pumpfun';
    isHD?: boolean;
}

async function ask(url: string, init: RequestInit) {
    const response = await fetch(url, { ...init, cache: 'no-store' });
    if (!response.ok) {
        const reason = (await response.text()).replace(/\s+/g, ' ').slice(0, 300);
        throw new Error(`${response.status} from ${new URL(url).host}: ${reason}`);
    }
    return response.json();
}

// Our own HD stream, sent directly from OBS
async function fetchLivepeerStream(signal: AbortSignal): Promise<Stream> {
    if (!DIRECT_STREAM_ENABLED || !LIVEPEER_API_KEY || !LIVEPEER_STREAM_ID || !LIVEPEER_PLAYBACK_ID) {
        return { isLive: false };
    }

    try {
        const status = await ask(`https://livepeer.studio/api/stream/${LIVEPEER_STREAM_ID}`, {
            headers: { 'Authorization': `Bearer ${LIVEPEER_API_KEY}` },
            signal,
        });
        if (!status.isActive) return { isLive: false };

        const video = `https://livepeer.studio/hls/${status.playbackId || LIVEPEER_PLAYBACK_ID}`;
        return {
            isLive: true,
            playlistUrl: `${video}/index.m3u8`,
            playlistUrlHigh: `${video}/1080p/index.m3u8`,
            playlistUrlMedium: `${video}/720p/index.m3u8`,
            playlistUrlLow: `${video}/360p/index.m3u8`,
            streamTitle: 'BEARCO Live - HD Direct Stream',
            source: 'livepeer',
            isHD: true,
        };
    } catch (error) {
        console.error('Livepeer gave no usable answer:', error);
        return { isLive: null };
    }
}

// pump.fun lists everyone who is live, in pages. It decides how many coins fit on one, so only an empty page is the end.
async function fetchPumpFunStream(signal: AbortSignal): Promise<Stream> {
    try {
        let offset = 0;
        for (let page = 0; page < 10; page++) {
            const coins = await ask(`${PUMP_FUN_LIVE}?offset=${offset}&limit=50`, {
                headers: {
                    'Accept': 'application/json',
                    'Origin': 'https://pump.fun',
                    'Referer': 'https://pump.fun/',
                },
                signal,
            });
            const ourStream = coins.find((coin: any) => coin.mint === BEARCO_TOKEN);

            if (ourStream) {
                return {
                    isLive: true,
                    playlistUrl: ourStream.playlist_url,
                    playlistUrlHigh: ourStream.playlist_url_high,
                    playlistUrlLow: ourStream.playlist_url_low,
                    viewerCount: ourStream.num_participants,
                    streamTitle: ourStream.livestream_title,
                    thumbnail: ourStream.thumbnail,
                    marketCap: ourStream.usd_market_cap,
                    source: 'pumpfun',
                };
            }
            if (!coins.length) return { isLive: false };

            offset += coins.length;
        }
        throw new Error(`the list goes on after ${offset} coins`);
    } catch (error) {
        console.error(`No usable answer from ${PUMP_FUN_LIVE}:`, error);
        return { isLive: null };
    }
}

// pump.fun tells other sites nothing about a coin that isn't live, and GeckoTerminal has no price for one that nobody
// trades. The blockchain still has it then: it follows from the two reserves of the account pump.fun sells the coin from.
async function fetchMarketCap(signal: AbortSignal): Promise<number | undefined> {
    try {
        const { data } = await ask(GECKOTERMINAL, { signal });
        const [bearco, sol] = [BEARCO_TOKEN, SOL].map(
            (address) => data.find((token: any) => token.attributes.address === address)?.attributes,
        );
        if (bearco?.fdv_usd) return Number(bearco.fdv_usd);

        const answer = await ask(SOLANA, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0', id: 1, method: 'getAccountInfo', params: [BEARCO_CURVE, { encoding: 'base64' }],
            }),
            signal,
        });
        if (!answer.result?.value) throw new Error(`no account ${BEARCO_CURVE} in ${JSON.stringify(answer)}`);

        const account = Buffer.from(answer.result.value.data[0], 'base64');
        const [tokens, lamports, supply] = [8, 16, 40].map((position) => Number(account.readBigUInt64LE(position)));
        if (!tokens) throw new Error('$BEARCO has left the account that pump.fun sold it from');

        return (lamports / 1e9) * (supply / tokens) * Number(sol.price_usd);
    } catch (error) {
        console.error('No market cap for $BEARCO:', error);
    }
}

export async function GET() {
    const signal = AbortSignal.timeout(5000); // The panel is waiting
    const [livepeer, pumpFun, marketCap] = await Promise.all([
        fetchLivepeerStream(signal),
        fetchPumpFunStream(signal),
        fetchMarketCap(signal),
    ]);

    // Livepeer has the better video, pump.fun knows the viewers
    let stream = pumpFun;
    if (livepeer.isLive) {
        stream = { ...pumpFun, ...livepeer };
    } else if (livepeer.isLive === null && !pumpFun.isLive) {
        stream = livepeer;
    }

    return NextResponse.json({ ...stream, marketCap: marketCap ?? stream.marketCap }, {
        // Everyone who asks within half a minute gets the same answer, so that a full house doesn't flood pump.fun
        headers: { 'Cache-Control': 'public, max-age=0, s-maxage=30' },
    });
}
