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
const DEXSCREENER = `https://api.dexscreener.com/tokens/v1/solana/${BEARCO_TOKEN}`;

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

async function ask(url: string, signal: AbortSignal, headers?: HeadersInit) {
    const response = await fetch(url, { headers, signal, cache: 'no-store' });
    if (!response.ok) {
        const reason = (await response.text()).replace(/\s+/g, ' ').slice(0, 300);
        throw new Error(`${response.status} ${reason}`);
    }
    return response.json();
}

// Our own HD stream, sent directly from OBS
async function fetchLivepeerStream(signal: AbortSignal): Promise<Stream> {
    if (!DIRECT_STREAM_ENABLED || !LIVEPEER_API_KEY || !LIVEPEER_STREAM_ID || !LIVEPEER_PLAYBACK_ID) {
        return { isLive: false };
    }

    try {
        const status = await ask(`https://livepeer.studio/api/stream/${LIVEPEER_STREAM_ID}`, signal, {
            'Authorization': `Bearer ${LIVEPEER_API_KEY}`,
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
            const coins = await ask(`${PUMP_FUN_LIVE}?offset=${offset}&limit=50`, signal, {
                'Accept': 'application/json',
                'Origin': 'https://pump.fun',
                'Referer': 'https://pump.fun/',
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

// pump.fun tells other sites nothing about a coin that isn't live. DexScreener does, and has a public API for it. A coin
// can trade in several places; the one with the most money in it has the most reliable price.
async function fetchMarketCap(signal: AbortSignal): Promise<number | undefined> {
    try {
        const pairs = await ask(DEXSCREENER, signal);
        const [largest] = pairs
            .filter((pair: any) => pair.baseToken?.address === BEARCO_TOKEN && pair.marketCap)
            .sort((a: any, b: any) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
        if (!largest) throw new Error(`no market cap in the ${pairs.length} places it knows`);
        return largest.marketCap;
    } catch (error) {
        console.error(`No usable answer from ${DEXSCREENER}:`, error);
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
