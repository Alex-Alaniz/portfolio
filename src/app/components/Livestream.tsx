'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import classNames from 'classnames';
import { Flex, Button } from '@/once-ui/components';
import { bearco, livestream } from '@/app/resources/bearco';
import styles from './Livestream.module.scss';

interface StreamData {
    isLive: boolean | null; // null: not known
    hlsPlaybackUrl?: string;
    hlsPlaybackUrlHigh?: string;
    hlsPlaybackUrlMedium?: string;
    hlsPlaybackUrlLow?: string;
    viewerCount?: number;
    streamTitle?: string;
    thumbnail?: string;
    marketCap?: number;
    source?: 'livepeer' | 'pumpfun';
    isHD?: boolean;
    kept?: number; // How many answers in a row said nothing that could replace this
}

interface StreamStats {
    bitrate?: number;
    resolution: string;
    fps?: number;
    droppedFrames: number;
    latency?: number;
}

type QualityLevel = 'auto' | 'low' | 'medium' | 'high';

const HLS_TYPE = 'application/vnd.apple.mpegurl';

const formatMarketCap = (marketCap?: number): string => {
    if (!marketCap) return '--';
    if (marketCap >= 1_000_000) {
        return `$${(marketCap / 1_000_000).toFixed(2)}M`;
    }
    if (marketCap >= 1_000) {
        return `$${(marketCap / 1_000).toFixed(1)}K`;
    }
    return `$${marketCap.toFixed(0)}`;
};

const formatBitrate = (bitrate: number): string => {
    if (bitrate >= 1000) {
        return `${(bitrate / 1000).toFixed(1)} Mbps`;
    }
    return `${bitrate.toFixed(0)} Kbps`;
};

interface LivestreamProps {
    narrow?: boolean; // In a column of text: laid out as on a phone, whatever the screen
}

export const Livestream = ({ narrow = false }: LivestreamProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const pointerIdle = useRef(false); // The page moves under the pointer, by the keys or a finger
    const [streamData, setStreamData] = useState<StreamData>({ isLive: null });
    const [isLoading, setIsLoading] = useState(true);
    const [quality, setQuality] = useState<QualityLevel>('auto');
    const [isBuffering, setIsBuffering] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const [volume, setVolume] = useState(0.8);
    const [showControls, setShowControls] = useState(false);
    const [keyboardFocus, setKeyboardFocus] = useState(false);
    const [showVolumeSlider, setShowVolumeSlider] = useState(false);
    const [showStats, setShowStats] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isPiP, setIsPiP] = useState(false);
    const [playerRun, setPlayerRun] = useState(0); // Counts up when the player has to start over
    const [videoFails, setVideoFails] = useState(false); // It doesn't load. The player keeps trying.
    const [streamStats, setStreamStats] = useState<StreamStats>({ resolution: '--', droppedFrames: 0 });
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const statsIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Fetch stream data from our API route
    const fetchStreamData = useCallback(async () => {
        let data: any = { isLive: null };
        try {
            const response = await fetch('/api/stream');

            if (!response.ok) {
                throw new Error('Failed to fetch stream data');
            }

            data = await response.json();
        } catch (err) {
            console.log('Stream fetch error:', err);
        }

        const video = videoRef.current;
        const plays = video && !video.paused && video.readyState > 2;

        // pump.fun keeps other sites' scripts, such as hls.js, from reading its video. The browser itself may play it, if it
        // has a player for such videos.
        const canPlay = data.source !== 'pumpfun' || document.createElement('video').canPlayType(HLS_TYPE);
        const playlists = canPlay ? data : {};

        setStreamData((known) => {
            const marketCap = data.marketCap ?? known.marketCap;

            // An answer can say nothing about the stream, or about the video we have. What we knew stays then, so that one
            // missed answer doesn't take a video away. After three in a row, only a video that still plays proves it right.
            const kept = (known.kept ?? 0) + 1;
            const saysNothing = data.isLive === null || (data.videoUnknown && known.source === 'livepeer');
            if (saysNothing && (kept <= 3 || plays)) {
                return { ...known, kept, marketCap, viewerCount: data.viewerCount ?? known.viewerCount };
            }

            return {
                isLive: data.isLive,
                hlsPlaybackUrl: playlists.playlistUrl,
                hlsPlaybackUrlHigh: playlists.playlistUrlHigh,
                hlsPlaybackUrlMedium: playlists.playlistUrlMedium,
                hlsPlaybackUrlLow: playlists.playlistUrlLow,
                viewerCount: data.viewerCount,
                streamTitle: data.streamTitle,
                thumbnail: data.thumbnail,
                marketCap,
                source: data.source,
                isHD: data.isHD,
            };
        });
        setIsLoading(false);
    }, []);

    // Get playback URL based on quality setting
    const getPlaybackUrl = useCallback(() => {
        switch (quality) {
            case 'high':
                return streamData.hlsPlaybackUrlHigh || streamData.hlsPlaybackUrl;
            case 'medium':
                return streamData.hlsPlaybackUrlMedium || streamData.hlsPlaybackUrl;
            case 'low':
                return streamData.hlsPlaybackUrlLow || streamData.hlsPlaybackUrl;
            case 'auto':
            default:
                return streamData.hlsPlaybackUrl;
        }
    }, [quality, streamData]);

    // Copy contract address to clipboard
    const copyContractAddress = async () => {
        try {
            await navigator.clipboard.writeText(bearco.tokenAddress);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    // Handle mouse movement for controls visibility
    const handleMouseMove = () => {
        if (pointerIdle.current) return; // The page moved, not the mouse
        setShowControls(true);
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
        }
        controlsTimeoutRef.current = setTimeout(() => {
            setShowControls(false);
            setShowVolumeSlider(false);
        }, 3000);
    };

    // Toggle mute
    const toggleMute = () => {
        if (videoRef.current) {
            if (isMuted) {
                videoRef.current.muted = false;
                videoRef.current.volume = volume;
                setIsMuted(false);
            } else {
                videoRef.current.muted = true;
                setIsMuted(true);
            }
        }
    };

    // Handle volume change
    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (videoRef.current) {
            videoRef.current.volume = newVolume;
            if (newVolume === 0) {
                setIsMuted(true);
                videoRef.current.muted = true;
            } else if (isMuted) {
                setIsMuted(false);
                videoRef.current.muted = false;
            }
        }
    };

    // Toggle fullscreen
    const toggleFullscreen = () => {
        if (!containerRef.current) return;

        if (document.fullscreenElement) {
            document.exitFullscreen();
        } else {
            containerRef.current.requestFullscreen();
        }
    };

    // Toggle Picture-in-Picture
    const togglePiP = async () => {
        if (!videoRef.current) return;

        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
                setIsPiP(false);
            } else if (document.pictureInPictureEnabled) {
                await videoRef.current.requestPictureInPicture();
                setIsPiP(true);
            }
        } catch (err) {
            console.error('PiP error:', err);
        }
    };

    // Toggle play/pause
    const togglePlay = () => {
        if (videoRef.current) {
            if (videoRef.current.paused) {
                videoRef.current.play();
            } else {
                videoRef.current.pause();
            }
        }
    };

    // Update stream statistics
    const updateStats = useCallback(() => {
        if (!videoRef.current) return;

        const video = videoRef.current;
        const hls = hlsRef.current; // Without it, the browser's own player is at work, and that one says less

        // Get current level info
        const currentLevel = hls?.levels[hls.currentLevel];
        const resolution = video.videoWidth
            ? `${video.videoWidth}x${video.videoHeight}`
            : '--';
        const bitrate = currentLevel && currentLevel.bitrate / 1000;

        // Get video quality info
        const videoQuality = video.getVideoPlaybackQuality?.();
        const droppedFrames = videoQuality?.droppedVideoFrames || 0;

        // Estimate latency
        const latency = hls?.liveSyncPosition
            ? Math.max(0, hls.liveSyncPosition - video.currentTime)
            : undefined;

        setStreamStats({
            bitrate,
            resolution,
            fps: currentLevel?.frameRate,
            droppedFrames,
            latency,
        });
    }, []);

    const playbackUrl = getPlaybackUrl();
    const hasVideo = !!streamData.isLive && !!playbackUrl;
    const showsVideo = hasVideo && !videoFails;

    // Is someone pointing at the player, or does it only lie under the pointer? Scrolling with the keys brings it under
    // a mouse at rest, and once tapped it counts as pointed at, even after a finger has scrolled it out of sight.
    useEffect(() => {
        let position = '';

        const handleMove = (e: PointerEvent) => {
            // Safari also reports a move when the page scrolls. The pointer is still in the same place then.
            const last = position;
            position = `${e.screenX},${e.screenY}`;
            if (last && last !== position) pointerIdle.current = false;
        };
        const handleWheel = () => {
            pointerIdle.current = false;
        };
        const handlePress = (e: PointerEvent) => {
            pointerIdle.current = !containerRef.current?.contains(e.target as Node);
        };
        const handleSwipe = () => {
            pointerIdle.current = true;
        };

        window.addEventListener('pointermove', handleMove);
        window.addEventListener('wheel', handleWheel, { passive: true });
        window.addEventListener('pointerdown', handlePress);
        window.addEventListener('pointercancel', handleSwipe);
        return () => {
            window.removeEventListener('pointermove', handleMove);
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('pointerdown', handlePress);
            window.removeEventListener('pointercancel', handleSwipe);
        };
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const onSlider = e.target instanceof HTMLInputElement && e.target.type === 'range';

            // Only handle if not typing in an input
            if (!onSlider && (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
                return;
            }

            // The keys are the page's, unless the video is showing and someone is using the player
            const pointedAt = containerRef.current?.matches(':hover') && !pointerIdle.current;
            const inUse = pointedAt || keyboardFocus || document.fullscreenElement === containerRef.current;
            if (!showsVideo || !inUse) {
                pointerIdle.current = true; // This key may scroll the page
                return;
            }

            // Ctrl+F and the like are the browser's, and so are the keys that work what the keyboard is on
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (onSlider && e.key.startsWith('Arrow')) return;
            if (e.key === ' ' && e.target instanceof Element && e.target.closest('a, button')) {
                // A click on one of the player's own controls leaves the focus there. Space still plays and pauses then.
                const clicked = containerRef.current?.contains(e.target) && !keyboardFocus;
                if (!clicked) return;
            }

            switch (e.key.toLowerCase()) {
                case ' ':
                case 'k':
                    e.preventDefault();
                    togglePlay();
                    break;
                case 'm':
                    e.preventDefault();
                    toggleMute();
                    break;
                case 'f':
                    e.preventDefault();
                    toggleFullscreen();
                    break;
                case 'p':
                    e.preventDefault();
                    togglePiP();
                    break;
                case 's':
                    e.preventDefault();
                    setShowStats(prev => !prev);
                    break;
                case 'arrowup':
                    e.preventDefault();
                    setVolume(prev => {
                        const newVol = Math.min(1, prev + 0.1);
                        if (videoRef.current) {
                            videoRef.current.volume = newVol;
                            if (newVol > 0 && isMuted) {
                                videoRef.current.muted = false;
                                setIsMuted(false);
                            }
                        }
                        return newVol;
                    });
                    break;
                case 'arrowdown':
                    e.preventDefault();
                    setVolume(prev => {
                        const newVol = Math.max(0, prev - 0.1);
                        if (videoRef.current) {
                            videoRef.current.volume = newVol;
                            if (newVol === 0) {
                                videoRef.current.muted = true;
                                setIsMuted(true);
                            }
                        }
                        return newVol;
                    });
                    break;
                case '1':
                    e.preventDefault();
                    setQuality('low');
                    break;
                case '2':
                    e.preventDefault();
                    setQuality('medium');
                    break;
                case '3':
                    e.preventDefault();
                    setQuality('high');
                    break;
                case '0':
                    e.preventDefault();
                    setQuality('auto');
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMuted, volume, keyboardFocus, showsVideo]);

    // Initialize HLS player when stream is live
    useEffect(() => {
        if (!streamData.isLive || !playbackUrl || !videoRef.current) {
            return;
        }

        const video = videoRef.current;
        let restart: NodeJS.Timeout | undefined;
        const startOver = () => {
            setVideoFails(true);
            restart ??= setTimeout(() => setPlayerRun((run) => run + 1), 5000);
        };
        const start = () => {
            video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        };

        if (Hls.isSupported() && streamData.source !== 'pumpfun') {
            const hls = new Hls({
                enableWorker: true,
                // Low latency mode for faster start and less buffering
                lowLatencyMode: true,

                // REDUCED buffer sizes to minimize buffering time
                maxBufferLength: 10,           // Only buffer 10 seconds ahead (was 30-60)
                maxMaxBufferLength: 20,        // Max 20 seconds during seek (was 60-120)
                maxBufferSize: 30 * 1000 * 1000, // 30MB buffer max (was 120MB)
                maxBufferHole: 0.5,            // Tolerate 0.5 second gaps (was 1)

                // Minimal back buffer
                backBufferLength: 10,          // Keep only 10 seconds back (was 30)

                // Live sync - stay close to live edge
                liveSyncDuration: 3,           // 3 seconds behind live (was 3-6)
                liveMaxLatencyDuration: 8,     // Max 8 seconds behind (was 8-15)
                liveDurationInfinity: true,
                liveBackBufferLength: 0,       // No back buffer for live

                // Start immediately at best quality we can handle
                startLevel: -1,                // Auto-select based on bandwidth
                capLevelToPlayerSize: true,    // Don't download larger than display

                // More aggressive ABR for faster quality switches
                abrEwmaDefaultEstimate: 3000000, // Assume 3Mbps to start
                abrBandWidthFactor: 0.9,       // Use 90% of measured bandwidth
                abrBandWidthUpFactor: 0.7,     // Quick to upgrade quality
                abrMaxWithRealBitrate: true,

                // Fast recovery settings
                nudgeMaxRetry: 5,              // Fewer retries (was 10)
                fragLoadingMaxRetry: 4,        // Fewer retries (was 10)
                manifestLoadingMaxRetry: 3,    // Fewer retries (was 6)
                levelLoadingMaxRetry: 3,       // Fewer retries (was 6)
                fragLoadingTimeOut: 10000,     // 10 second timeout (was 30)
                manifestLoadingTimeOut: 10000, // 10 second timeout (was 30)

                // Progressive loading for faster start
                progressive: true,
            });

            hls.loadSource(playbackUrl);
            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {
                // Start playing immediately
                setIsBuffering(false);
                video.play().then(() => {
                    setIsPlaying(true);
                }).catch(() => {
                    setIsPlaying(false);
                });
            });

            hls.on(Hls.Events.FRAG_BUFFERED, () => {
                // Fragment buffered successfully, we're good
                setIsBuffering(false);
            });

            hls.on(Hls.Events.ERROR, (_event, data) => {
                if (data.fatal) {
                    switch (data.type) {
                        case Hls.ErrorTypes.NETWORK_ERROR:
                            console.log('Network error, attempting recovery...');
                            // Without a first playlist there is nothing to go on with
                            if (hls.levels.length) hls.startLoad();
                            else startOver();
                            break;
                        case Hls.ErrorTypes.MEDIA_ERROR:
                            console.log('Media error, attempting recovery...');
                            hls.recoverMediaError();
                            break;
                        default:
                            console.log('Fatal error, destroying and reloading...');
                            hls.destroy();
                            startOver();
                            break;
                    }
                } else if (data.details === Hls.ErrorDetails.BUFFER_STALLED_ERROR) {
                    // Only show buffering on actual stalls, not during normal loading
                    setIsBuffering(true);
                    // Only ever ahead: a jump back would play the last seconds again and again once the stream is over
                    if (hls.liveSyncPosition && video.currentTime < hls.liveSyncPosition) {
                        video.currentTime = hls.liveSyncPosition;
                    }
                }
            });

            // Periodically sync to live edge if we fall behind
            hls.on(Hls.Events.LEVEL_LOADED, () => {
                if (hls.liveSyncPosition && video.currentTime < hls.liveSyncPosition - 10) {
                    video.currentTime = hls.liveSyncPosition - 2;
                }
            });

            hlsRef.current = hls;
        } else if (video.canPlayType(HLS_TYPE)) {
            video.src = playbackUrl;
            video.addEventListener('loadedmetadata', start);
            video.addEventListener('error', startOver);
        }

        // Start stats interval
        statsIntervalRef.current = setInterval(updateStats, 1000);

        const handleWaiting = () => setIsBuffering(true);
        const handlePlaying = () => {
            setIsBuffering(false);
            setIsPlaying(true);
        };
        const handleCanPlay = () => {
            setIsBuffering(false);
            setVideoFails(false);
        };
        const handlePause = () => setIsPlaying(false);
        const handleLeavePiP = () => setIsPiP(false);
        const handleEnterPiP = () => setIsPiP(true);

        video.addEventListener('waiting', handleWaiting);
        video.addEventListener('playing', handlePlaying);
        video.addEventListener('canplay', handleCanPlay);
        video.addEventListener('pause', handlePause);
        video.addEventListener('leavepictureinpicture', handleLeavePiP);
        video.addEventListener('enterpictureinpicture', handleEnterPiP);

        return () => {
            clearTimeout(restart);
            video.removeEventListener('loadedmetadata', start);
            video.removeEventListener('error', startOver);
            video.removeEventListener('waiting', handleWaiting);
            video.removeEventListener('playing', handlePlaying);
            video.removeEventListener('canplay', handleCanPlay);
            video.removeEventListener('pause', handlePause);
            video.removeEventListener('leavepictureinpicture', handleLeavePiP);
            video.removeEventListener('enterpictureinpicture', handleEnterPiP);
            if (hlsRef.current) {
                hlsRef.current.destroy();
                hlsRef.current = null;
            }
            if (statsIntervalRef.current) {
                clearInterval(statsIntervalRef.current);
            }
        };
    }, [streamData.isLive, streamData.source, playbackUrl, playerRun, updateStats]);

    // Poll for stream updates
    useEffect(() => {
        fetchStreamData();
        const interval = setInterval(fetchStreamData, 30000);
        return () => clearInterval(interval);
    }, [fetchStreamData]);

    // Cleanup controls timeout
    useEffect(() => {
        return () => {
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }
        };
    }, []);

    // The shape of the volume icon, based on the level. The icon itself has to stay the same element: the player
    // redraws every second, and replacing the icon under a pressed mouse button would lose the click.
    const volumeIcon = isMuted || volume === 0
        ? 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z'
        : volume < 0.5
        ? 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z'
        : 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z';

    const playIcon = (
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path d="M4 2l15 9-15 9z" fill="currentColor"/>
        </svg>
    );

    const liveBadge = (
        <div className={classNames(styles.badge, styles.liveBadge)}>
            {['LIVE', streamData.isHD && 'HD', streamData.viewerCount && `${streamData.viewerCount} watching`].filter(Boolean).join(' • ')}
        </div>
    );

    const controlsShown = showControls || keyboardFocus;

    // When the stream ends the controls go, and no blur event says that the focus went with them.
    useEffect(() => {
        if (!showsVideo) setKeyboardFocus(false);
    }, [showsVideo]);

    // A video that comes back starts at full volume, but the visitor may have turned the last one down.
    useEffect(() => {
        if (videoRef.current) videoRef.current.volume = volume;
    }, [hasVideo, volume]);

    return (
        <Flex
            fillWidth
            direction="column"
            gap="20"
            className={classNames(narrow && styles.narrow)}>
            <div className={classNames(styles.panel, hasVideo && styles.live)}>
                <div className={styles.bar}>
                    <span className={styles.squares} aria-hidden="true"><i/><i/><i/></span>
                    <span className={styles.title}>
                        {streamData.isLive ? (streamData.streamTitle || '$BEARCO Live') : '$BEARCO on pump.fun'}
                    </span>
                </div>

                {/* Video Player or Placeholder */}
                <div
                    ref={containerRef}
                    className={styles.picture}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={() => {
                        setShowControls(false);
                        setShowVolumeSlider(false);
                    }}>
                    {hasVideo && (
                        <video
                            ref={videoRef}
                            className={styles.video}
                            playsInline
                            muted={isMuted}
                            poster={streamData.thumbnail}
                            preload="auto"
                            onClick={togglePlay}
                        />
                    )}

                    {showsVideo ? (
                        <>
                            {/* Stream Stats Overlay */}
                            {showStats && (
                                <div className={styles.stats}>
                                    <div>
                                        <span>Resolution:</span>
                                        <span>{streamStats.resolution}</span>
                                    </div>
                                    <div>
                                        <span>Bitrate:</span>
                                        <span>{streamStats.bitrate ? formatBitrate(streamStats.bitrate) : '--'}</span>
                                    </div>
                                    <div>
                                        <span>FPS:</span>
                                        <span>{streamStats.fps ?? '--'}</span>
                                    </div>
                                    <div>
                                        <span>Latency:</span>
                                        <span>{streamStats.latency === undefined ? '--' : `${streamStats.latency.toFixed(1)}s`}</span>
                                    </div>
                                    <div>
                                        <span>Dropped:</span>
                                        <span>{streamStats.droppedFrames}</span>
                                    </div>
                                    <div>
                                        <span>Source:</span>
                                        <span>{streamData.source}</span>
                                    </div>
                                </div>
                            )}

                            {/* Buffering Overlay */}
                            {isBuffering && (
                                <div className={styles.buffering}>
                                    <span className={styles.squares} aria-hidden="true"><i/><i/><i/></span>
                                    {streamData.isHD ? 'Loading HD Stream...' : 'Buffering...'}
                                </div>
                            )}

                            {/* Click to Play Overlay */}
                            {!isPlaying && !isBuffering && (
                                <div
                                    className={classNames(styles.paused, controlsShown && styles.besideControls)}
                                    onClick={() => videoRef.current?.play()}>
                                    <span className={styles.play}>{playIcon}</span>
                                </div>
                            )}

                            {liveBadge}

                            {/* Keyboard Shortcuts Hint */}
                            {controlsShown && (
                                <div className={styles.shortcuts}>
                                    <span>K: Play/Pause</span>
                                    <span>M: Mute</span>
                                    <span>F: Fullscreen</span>
                                    <span>P: PiP</span>
                                    <span>S: Stats</span>
                                </div>
                            )}

                            {/* Custom Controls Bar */}
                            <div
                                className={classNames(styles.controls, controlsShown && styles.controlsVisible)}
                                // People using the keyboard need to see the control they are on. A click moves the
                                // focus too, but must not keep the controls over the picture.
                                onFocus={(e) => setKeyboardFocus(e.target.matches(':focus-visible'))}
                                onBlur={() => setKeyboardFocus(false)}>
                                {/* Play/Pause */}
                                <button
                                    onClick={togglePlay}
                                    className={styles.control}
                                    title={isPlaying ? 'Pause (K)' : 'Play (K)'}>
                                    {isPlaying ? (
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                                        </svg>
                                    ) : (
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M8 5v14l11-7z"/>
                                        </svg>
                                    )}
                                </button>

                                {/* Volume with Slider */}
                                <div
                                    className={styles.volume}
                                    onMouseEnter={() => setShowVolumeSlider(true)}
                                    onMouseLeave={() => setShowVolumeSlider(false)}>
                                    <button
                                        onClick={toggleMute}
                                        className={styles.control}
                                        title={isMuted ? 'Unmute (M)' : 'Mute (M)'}>
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d={volumeIcon}/>
                                        </svg>
                                    </button>
                                    <div className={classNames(styles.sliderSpace, showVolumeSlider && styles.sliderVisible)}>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.01"
                                            value={isMuted ? 0 : volume}
                                            onChange={handleVolumeChange}
                                            className={styles.slider}
                                            title={`Volume: ${Math.round(volume * 100)}%`}
                                        />
                                    </div>
                                </div>

                                {/* Quality Selector */}
                                <div className={styles.qualities}>
                                    {(['auto', 'low', 'medium', 'high'] as QualityLevel[]).map((q) => (
                                        <button
                                            key={q}
                                            onClick={() => setQuality(q)}
                                            className={classNames(styles.quality, quality === q && styles.active)}
                                            title={`${q === 'auto' ? 'Auto (0)' : q === 'low' ? '360p (1)' : q === 'medium' ? '720p (2)' : '1080p (3)'}`}>
                                            {q === 'auto' ? 'Auto' : q === 'low' ? '360p' : q === 'medium' ? '720p' : '1080p'}
                                        </button>
                                    ))}
                                </div>

                                <div className={styles.views}>
                                    {/* Stats Toggle */}
                                    <button
                                        onClick={() => setShowStats(!showStats)}
                                        className={classNames(styles.control, showStats && styles.active)}
                                        title="Toggle Stats (S)">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                                        </svg>
                                    </button>

                                    {/* Picture-in-Picture */}
                                    <button
                                        onClick={togglePiP}
                                        className={classNames(styles.control, isPiP && styles.active)}
                                        title="Picture-in-Picture (P)">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14z"/>
                                        </svg>
                                    </button>

                                    {/* Fullscreen */}
                                    <button
                                        onClick={toggleFullscreen}
                                        className={styles.control}
                                        title="Fullscreen (F)">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : streamData.isLive ? (
                        // There's no video that plays here, or it doesn't load at the moment. The link covers the player then.
                        <a
                            href={bearco.pumpFunUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Watch on pump.fun (opens in a new tab)"
                            className={styles.streamLink}>
                            {streamData.thumbnail && (
                                <img src={streamData.thumbnail} alt="" className={styles.thumbnail}/>
                            )}
                            <span className={classNames(styles.play, styles.watch)}>{playIcon} Watch on pump.fun</span>
                            {liveBadge}
                        </a>
                    ) : !isLoading && (
                        <div className={styles.notice}>
                            <span>{streamData.isLive === null ? 'Status unknown' : 'Off air'}</span>
                            <p>{streamData.isLive === null ? livestream.unknown : livestream.offline}</p>
                        </div>
                    )}
                </div>

                {/* Token Info */}
                <div className={styles.details}>
                    <dl className={styles.facts}>
                        <div>
                            <dt>Token</dt>
                            <dd>$BEARCO</dd>
                        </div>
                        <div>
                            <dt>Chain</dt>
                            <dd>Solana</dd>
                        </div>
                        <div>
                            <dt>Platform</dt>
                            <dd>pump.fun</dd>
                        </div>
                        <div>
                            <dt>Status</dt>
                            <dd className={classNames(streamData.isLive && styles.on)}>
                                {isLoading ? '...' : streamData.isLive === null ? '--' : streamData.isLive ? 'LIVE' : 'Offline'}
                                {streamData.isHD && streamData.isLive && ' HD'}
                            </dd>
                        </div>
                        <div>
                            <dt>Market cap</dt>
                            <dd>{formatMarketCap(streamData.marketCap)}</dd>
                        </div>
                        {streamData.isLive && typeof streamData.viewerCount === 'number' && (
                            <div>
                                <dt>Viewers</dt>
                                <dd>{streamData.viewerCount}</dd>
                            </div>
                        )}
                    </dl>

                    {/* Contract Address with Copy */}
                    <button
                        className={styles.address}
                        onClick={copyContractAddress}
                        title="Copy to clipboard">
                        <span className={styles.token}>{bearco.tokenAddress}</span>
                        <span role="status" className={styles.copied}>{copied && 'Copied!'}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            {copied ? (
                                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                            ) : (
                                <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {/* Action Buttons */}
            <Flex gap="12" wrap>
                <Button
                    href={bearco.pumpFunUrl}
                    variant="primary"
                    suffixIcon="arrowUpRight">
                    {streamData.isLive ? 'Watch on pump.fun' : 'Open on pump.fun'}
                </Button>
                <Button
                    href={`https://solscan.io/token/${bearco.tokenAddress}`}
                    variant="secondary"
                    suffixIcon="arrowUpRight">
                    View Token
                </Button>
            </Flex>
        </Flex>
    );
};
