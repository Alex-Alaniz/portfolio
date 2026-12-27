import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { baseURL } from '@/app/resources';
import { person } from '@/app/resources'; 

// Colors from src/once-ui/tokens/scheme.scss. This picture can't use the site's variables.
const orange = '#fe6a00';
const grid = '#0c0c0c';

// Long titles get smaller letters, so they fit.
function titleSize(title: string) {
    if (title.length <= 60) return 128;
    if (title.length <= 120) return 96;
    return 72;
}

export async function GET(request: Request) {
    let url = new URL(request.url)
    let title = url.searchParams.get('title') || 'Portfolio'
    const [sansData, monoData, xGlyphData] = await Promise.all([
        readFile(join(process.cwd(), 'public/fonts/IBMPlexSans-Regular.woff')),
        readFile(join(process.cwd(), 'public/fonts/IBMPlexMono-Regular.woff')),
        // IBM Plex has no "𝕏", used in the site owner's name. This subset holds only that character.
        readFile(join(process.cwd(), 'public/fonts/NotoSansMath-X.ttf')),
    ]);

    return new ImageResponse(
        (
            <div
                style={{
                    display: 'flex',
                    width: '100%',
                    height: '100%',
                    padding: 80,
                    backgroundColor: '#020202',
                    backgroundImage: `linear-gradient(to right, ${grid} 2px, transparent 2px), linear-gradient(to bottom, ${grid} 2px, transparent 2px)`,
                    backgroundSize: '120px 120px',
                    fontFamily: 'IBM Plex Sans',
                    color: '#eeeeee',
                }}>
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        padding: '72px 88px',
                        border: '2px solid rgba(254, 106, 0, 0.6)',
                        backgroundColor: '#0d0600',
                    }}>
                    <div style={{ position: 'absolute', top: -2, right: -2, width: 160, height: 6, backgroundColor: orange }}/>
                    <div style={{ position: 'absolute', top: -2, right: -2, width: 6, height: 160, backgroundColor: orange }}/>
                    <span
                        style={{
                            fontFamily: 'IBM Plex Mono',
                            fontSize: 28,
                            letterSpacing: '0.3em',
                            textTransform: 'uppercase',
                            color: orange,
                        }}>
                        {new URL(baseURL).hostname.replace('www.', '')}
                    </span>
                    <span
                        style={{
                            display: 'block',
                            fontSize: titleSize(title),
                            lineHeight: 1.2,
                            letterSpacing: '-0.03em',
                            whiteSpace: 'pre-wrap',
                            textWrap: 'balance',
                            lineClamp: 5,
                        }}>
                        {title}
                    </span>
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 40
                        }}>
                        <img src={baseURL + person.avatar}
                            width={128}
                            height={128}
                            style={{
                                objectFit: 'cover',
                                border: '2px solid #262626',
                            }}/>
                        <div
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 16
                            }}>
                            <span
                                style={{
                                    fontSize: 48,
                                    lineHeight: 1,
                                }}>
                                {person.name}
                            </span>
                            <span
                                style={{
                                    fontFamily: 'IBM Plex Mono',
                                    fontSize: 28,
                                    lineHeight: 1,
                                    color: '#929292',
                                }}>
                                {person.role}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        ),
        {
            width: 1920,
            height: 1080,
            // Vercel keeps each finished picture until the next deploy. Without this it would draw it for every request.
            headers: { 'Cache-Control': 'public, max-age=0, s-maxage=31536000' },
            fonts: [
                {
                    name: 'IBM Plex Sans',
                    data: sansData,
                    style: 'normal',
                },
                {
                    name: 'IBM Plex Mono',
                    data: monoData,
                    style: 'normal',
                },
                {
                    name: 'Noto Sans Math',
                    data: xGlyphData,
                    style: 'normal',
                },
              ],
        }
    )
}
