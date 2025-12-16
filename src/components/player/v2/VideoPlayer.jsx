import React, { useEffect, useRef, useState } from 'react'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import './player.css'

const VideoPlayer = ({
    videoSrc = 'https://cdn.swpts.site/stream/movies/51/master.m3u8',
    poster = '',
    autoplay = false,
    controls = true,
    responsive = true,
    fluid = true
}) => {
    const videoRef = useRef(null)
    const playerRef = useRef(null)
    const [stats, setStats] = useState({
        currentQuality: '-',
        bitrate: '-',
        buffer: '-',
        droppedFrames: 0,
        bandwidth: '-'
    })
    const [isReady, setIsReady] = useState(false)

    useEffect(() => {
        // Make sure Video.js player is only initialized once
        if (!playerRef.current) {
            const videoElement = videoRef.current

            if (!videoElement) return

            const player = (playerRef.current = videojs(
                videoElement,
                {
                    controls: controls,
                    responsive: responsive,
                    fluid: fluid,
                    autoplay: autoplay,
                    preload: 'auto',
                    poster: poster,
                    html5: {
                        vhs: {
                            // Video.js HTTP Streaming (VHS) options
                            overrideNative: true,
                            enableLowInitialPlaylist: true,
                            smoothQualityChange: true,
                            fastQualityChange: true,
                            bandwidth: 4000000,
                            limitRenditionByPlayerDimensions: true
                        },
                        nativeAudioTracks: false,
                        nativeVideoTracks: false
                    },
                    controlBar: {
                        children: [
                            'playToggle',
                            'volumePanel',
                            'currentTimeDisplay',
                            'timeDivider',
                            'durationDisplay',
                            'progressControl',
                            'remainingTimeDisplay',
                            'playbackRateMenuButton',
                            'qualitySelector',
                            'fullscreenToggle'
                        ]
                    },
                    playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2]
                },
                () => {
                    console.log('Player is ready')
                    setIsReady(true)

                    // Player ready callback
                    player.src({
                        src: videoSrc,
                        type: 'application/x-mpegURL'
                    })

                    // Set up event listeners
                    setupEventListeners(player)
                }
            ))
        } else {
            // Update source if videoSrc changes
            const player = playerRef.current
            player.src({
                src: videoSrc,
                type: 'application/x-mpegURL'
            })
        }
    }, [videoSrc, autoplay, controls, responsive, fluid, poster])

    const setupEventListeners = (player) => {
        // Quality change detection
        player.on('loadedmetadata', () => {
            updateQualityInfo(player)
        })

        // Track quality switches
        const tech = player.tech({ IWillNotUseThisInPlugins: true })
        if (tech && tech.vhs) {
            tech.vhs.on('loadedplaylist', () => {
                updateQualityInfo(player)
            })
        }

        // Update stats periodically
        const statsInterval = setInterval(() => {
            if (player && !player.isDisposed()) {
                updateStats(player)
            } else {
                clearInterval(statsInterval)
            }
        }, 1000)

        // Error handling
        player.on('error', (error) => {
            const playerError = player.error()
            console.error('Video.js Error:', playerError)

            if (playerError) {
                // Try to recover from errors
                if (playerError.code === 4) {
                    // MEDIA_ERR_SRC_NOT_SUPPORTED
                    console.log('Attempting to reload...')
                    setTimeout(() => {
                        player.src(videoSrc)
                    }, 2000)
                }
            }
        })
    }

    const updateQualityInfo = (player) => {
        try {
            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs) {
                const playlists = tech.vhs.playlists
                const currentPlaylist = playlists?.media()

                if (currentPlaylist) {
                    const height =
                        currentPlaylist.attributes?.RESOLUTION?.height || '-'
                    const bandwidth = currentPlaylist.attributes?.BANDWIDTH || 0

                    setStats((prev) => ({
                        ...prev,
                        currentQuality: height !== '-' ? `${height}p` : 'Auto',
                        bitrate:
                            bandwidth > 0
                                ? `${Math.round(bandwidth / 1000)} kbps`
                                : '-'
                    }))
                }
            }
        } catch (error) {
            console.error('Error updating quality info:', error)
        }
    }

    const updateStats = (player) => {
        try {
            // Buffer info
            const buffered = player.buffered()
            if (buffered.length > 0 && player.currentTime()) {
                const bufferEnd = buffered.end(buffered.length - 1)
                const buffer = bufferEnd - player.currentTime()

                setStats((prev) => ({
                    ...prev,
                    buffer: buffer > 0 ? `${buffer.toFixed(2)}s` : '0s'
                }))
            }

            // Bandwidth estimate
            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs && tech.vhs.systemBandwidth) {
                const bandwidth = tech.vhs.systemBandwidth
                setStats((prev) => ({
                    ...prev,
                    bandwidth: `${Math.round(bandwidth / 1000)} kbps`
                }))
            }

            // Dropped frames
            if (player.el()) {
                const videoElement = player.el().querySelector('video')
                if (videoElement && videoElement.getVideoPlaybackQuality) {
                    const quality = videoElement.getVideoPlaybackQuality()
                    setStats((prev) => ({
                        ...prev,
                        droppedFrames: quality.droppedVideoFrames || 0
                    }))
                }
            }
        } catch (error) {
            console.error('Error updating stats:', error)
        }
    }

    // Dispose the Video.js player when component unmounts
    useEffect(() => {
        const player = playerRef.current

        return () => {
            if (player && !player.isDisposed()) {
                player.dispose()
                playerRef.current = null
            }
        }
    }, [])

    return (
        <div className="w-full max-w-6xl mx-auto p-4">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-white mb-2">
                    🎬 Adaptive Video Streaming Player
                </h1>
                <p className="text-gray-400 text-sm">
                    Powered by Video.js with HLS support
                </p>
            </div>

            <div className="relative rounded-lg overflow-hidden shadow-2xl bg-black">
                <div data-vjs-player>
                    <video
                        ref={videoRef}
                        className="video-js vjs-big-play-centered vjs-16-9"
                        playsInline
                    />
                </div>
            </div>

            {/* Stats Panel */}
            <div className="mt-4 bg-gray-900 rounded-lg p-4 border border-gray-800">
                <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
                    📊 Playback Statistics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-gray-800 rounded p-3">
                        <div className="text-gray-400 text-xs mb-1">
                            Quality
                        </div>
                        <div className="text-green-400 font-mono font-bold">
                            {stats.currentQuality}
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded p-3">
                        <div className="text-gray-400 text-xs mb-1">
                            Bitrate
                        </div>
                        <div className="text-blue-400 font-mono font-bold">
                            {stats.bitrate}
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded p-3">
                        <div className="text-gray-400 text-xs mb-1">Buffer</div>
                        <div className="text-purple-400 font-mono font-bold">
                            {stats.buffer}
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded p-3">
                        <div className="text-gray-400 text-xs mb-1">
                            Dropped Frames
                        </div>
                        <div className="text-yellow-400 font-mono font-bold">
                            {stats.droppedFrames}
                        </div>
                    </div>
                    <div className="bg-gray-800 rounded p-3">
                        <div className="text-gray-400 text-xs mb-1">
                            Bandwidth
                        </div>
                        <div className="text-cyan-400 font-mono font-bold">
                            {stats.bandwidth}
                        </div>
                    </div>
                </div>
            </div>

            {/* Info Panel */}
            <div className="mt-4 bg-gray-900 rounded-lg p-4 border border-gray-800">
                <h3 className="text-white font-semibold mb-2 text-sm">
                    ℹ️ Features
                </h3>
                <ul className="text-gray-400 text-sm space-y-1">
                    <li>✅ Adaptive bitrate streaming (HLS)</li>
                    <li>✅ Auto quality switching based on network</li>
                    <li>✅ Variable playback speeds (0.5x - 2x)</li>
                    <li>✅ Smooth quality transitions</li>
                    <li>✅ Buffer monitoring and optimization</li>
                    <li>✅ Error recovery and resilience</li>
                    <li>✅ Mobile and desktop responsive</li>
                </ul>
            </div>
        </div>
    )
}

export default VideoPlayer
