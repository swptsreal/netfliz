import React, { useCallback, useEffect, useRef, useState } from 'react'
import videojs from 'video.js'
import 'video.js/dist/video-js.css' // Custom Quality Selector Plugin

// Custom Quality Selector Plugin
const qualitySelectorPlugin = function (options = {}) {
    const player = this
    const Button = videojs.getComponent('MenuButton')
    const MenuItem = videojs.getComponent('MenuItem')

    class QualityMenuItem extends MenuItem {
        constructor(player, options) {
            super(player, options)
            this.level = options.level
            this.isAuto = options.isAuto

            this.on('click', () => {
                const tech = player.tech({ IWillNotUseThisInPlugins: true })
                if (tech && tech.vhs) {
                    if (this.isAuto) {
                        tech.vhs.representations().forEach((rep, i) => {
                            rep.enabled(true)
                        })
                    } else {
                        tech.vhs.representations().forEach((rep, i) => {
                            rep.enabled(i === this.level)
                        })
                    }
                }
            })
        }
    }

    class QualityMenuButton extends Button {
        constructor(player, options) {
            super(player, options)
            this.controlText('Quality')
            this.addClass('vjs-quality-selector')
        }

        createItems() {
            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            const items = []

            if (tech && tech.vhs && tech.vhs.representations()) {
                // Add Auto option
                items.push(
                    new QualityMenuItem(player, {
                        label: 'Auto',
                        isAuto: true
                    })
                )

                // Add quality options
                const reps = tech.vhs.representations()
                reps.forEach((rep, index) => {
                    const height = rep.height || 'Unknown'
                    const bandwidth = rep.bandwidth
                        ? Math.round(rep.bandwidth / 1000)
                        : 0
                    items.push(
                        new QualityMenuItem(player, {
                            label: `${height}p (${bandwidth} kbps)`,
                            level: index,
                            isAuto: false
                        })
                    )
                })
            }

            return items
        }
    }

    videojs.registerComponent('QualityMenuButton', QualityMenuButton)
    player
        .getChild('controlBar')
        .addChild(
            'QualityMenuButton',
            {},
            player.getChild('controlBar').children().length - 1
        )
}

videojs.registerPlugin('qualitySelector', qualitySelectorPlugin)

const AdvancedVideoPlayer = ({
    videoSrc,
    movieId,
    movieTitle = 'Video Player',
    onTimeUpdate,
    onEnded,
    onError,
    autoplay = false,
    startTime = 0
}) => {
    const videoRef = useRef(null)
    const playerRef = useRef(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [volume, setVolume] = useState(100)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [qualities, setQualities] = useState([])
    const [selectedQuality, setSelectedQuality] = useState('auto')

    const [stats, setStats] = useState({
        currentQuality: 'Auto',
        bitrate: '-',
        buffer: '-',
        droppedFrames: 0,
        bandwidth: '-',
        fps: '-'
    })

    // Initialize player
    useEffect(() => {
        if (!playerRef.current && videoRef.current) {
            const player = (playerRef.current = videojs(videoRef.current, {
                controls: true,
                responsive: true,
                fluid: true,
                autoplay: autoplay,
                preload: 'auto',
                html5: {
                    vhs: {
                        overrideNative: true,
                        enableLowInitialPlaylist: true,
                        smoothQualityChange: true,
                        fastQualityChange: true,
                        limitRenditionByPlayerDimensions: true,
                        bandwidth: 5000000,
                        useDevicePixelRatio: true
                    }
                },
                playbackRates: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
            }))

            // Initialize quality selector plugin
            player.qualitySelector()

            // Set up all event listeners
            setupEventListeners(player)

            // Load video source
            player.src({
                src: videoSrc,
                type: 'application/x-mpegURL'
            })

            // Set start time if provided
            if (startTime > 0) {
                player.one('loadedmetadata', () => {
                    player.currentTime(startTime)
                })
            }

            return () => {
                if (player && !player.isDisposed()) {
                    player.dispose()
                    playerRef.current = null
                }
            }
        }
    }, [])

    // Update source if changed
    useEffect(() => {
        if (playerRef.current && videoSrc) {
            playerRef.current.src({
                src: videoSrc,
                type: 'application/x-mpegURL'
            })
        }
    }, [videoSrc])

    const setupEventListeners = (player) => {
        // Ready
        player.on('loadedmetadata', () => {
            setLoading(false)
            setDuration(player.duration())
            updateQualitiesList(player)
        })

        // Play/Pause
        player.on('play', () => setIsPlaying(true))
        player.on('pause', () => setIsPlaying(false))

        // Time update
        player.on('timeupdate', () => {
            const time = player.currentTime()
            setCurrentTime(time)
            onTimeUpdate?.(time)
        })

        // Ended
        player.on('ended', () => {
            setIsPlaying(false)
            onEnded?.()
        })

        // Volume
        player.on('volumechange', () => {
            setVolume(Math.round(player.volume() * 100))
        })

        // Fullscreen
        player.on('fullscreenchange', () => {
            setIsFullscreen(player.isFullscreen())
        })

        // Loading
        player.on('waiting', () => setLoading(true))
        player.on('canplay', () => setLoading(false))

        // Error
        player.on('error', () => {
            const err = player.error()
            setError(err)
            onError?.(err)
        })

        // Quality tracking
        const tech = player.tech({ IWillNotUseThisInPlugins: true })
        if (tech && tech.vhs) {
            tech.vhs.on('loadedplaylist', () => {
                updateQualitiesList(player)
                updateQualityInfo(player)
            })
        }

        // Stats update
        const interval = setInterval(() => {
            if (player && !player.isDisposed()) {
                updateStats(player)
            }
        }, 1000)

        player.on('dispose', () => clearInterval(interval))
    }

    const updateQualitiesList = (player) => {
        try {
            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs && tech.vhs.representations) {
                const reps = tech.vhs.representations()
                const qualitiesArray = reps.map((rep, index) => ({
                    index,
                    height: rep.height || 0,
                    bandwidth: rep.bandwidth || 0,
                    label: rep.height ? `${rep.height}p` : 'Unknown'
                }))
                setQualities([{ index: -1, label: 'Auto' }, ...qualitiesArray])
            }
        } catch (error) {
            console.error('Error updating qualities list:', error)
        }
    }

    const updateQualityInfo = (player) => {
        try {
            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs) {
                const playlist = tech.vhs.playlists?.media()
                if (playlist) {
                    const height = playlist.attributes?.RESOLUTION?.height || 0
                    const bandwidth = playlist.attributes?.BANDWIDTH || 0

                    setStats((prev) => ({
                        ...prev,
                        currentQuality: height ? `${height}p` : 'Auto',
                        bitrate: bandwidth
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
            const buffered = player.buffered()
            if (buffered.length > 0) {
                const bufferEnd = buffered.end(buffered.length - 1)
                const buffer = bufferEnd - player.currentTime()
                setStats((prev) => ({
                    ...prev,
                    buffer: `${buffer.toFixed(1)}s`
                }))
            }

            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs) {
                const bandwidth = tech.vhs.systemBandwidth
                if (bandwidth) {
                    setStats((prev) => ({
                        ...prev,
                        bandwidth: `${Math.round(bandwidth / 1000)} kbps`
                    }))
                }
            }

            // FPS
            const videoEl = player.el()?.querySelector('video')
            if (videoEl && videoEl.getVideoPlaybackQuality) {
                const quality = videoEl.getVideoPlaybackQuality()
                setStats((prev) => ({
                    ...prev,
                    droppedFrames: quality.droppedVideoFrames || 0,
                    fps: quality.totalVideoFrames
                        ? Math.round(
                              quality.totalVideoFrames / player.currentTime()
                          )
                        : '-'
                }))
            }
        } catch (error) {
            console.error('Error updating stats:', error)
        }
    }

    // Control functions
    const togglePlay = useCallback(() => {
        const player = playerRef.current
        if (player) {
            if (player.paused()) {
                player.play()
            } else {
                player.pause()
            }
        }
    }, [])

    const handleSeek = useCallback((time) => {
        const player = playerRef.current
        if (player) {
            player.currentTime(time)
        }
    }, [])

    const skipTime = useCallback((seconds) => {
        const player = playerRef.current
        if (player) {
            player.currentTime(
                Math.min(
                    player.duration(),
                    Math.max(0, player.currentTime() + seconds)
                )
            )
        }
    }, [])

    const handleVolumeChange = useCallback((vol) => {
        const player = playerRef.current
        if (player) {
            player.volume(vol / 100)
        }
    }, [])

    const toggleMute = useCallback(() => {
        const player = playerRef.current
        if (player) {
            player.muted(!player.muted())
        }
    }, [])

    const changeQuality = useCallback(
        (qualityIndex) => {
            const player = playerRef.current
            if (!player) return

            const tech = player.tech({ IWillNotUseThisInPlugins: true })
            if (tech && tech.vhs) {
                if (qualityIndex === -1) {
                    // Auto
                    tech.vhs
                        .representations()
                        .forEach((rep) => rep.enabled(true))
                    setSelectedQuality('auto')
                } else {
                    // Specific quality
                    tech.vhs.representations().forEach((rep, i) => {
                        rep.enabled(i === qualityIndex)
                    })
                    const quality = qualities.find(
                        (q) => q.index === qualityIndex
                    )
                    setSelectedQuality(quality?.label || 'auto')
                }
            }
        },
        [qualities]
    )

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return '0:00'
        const h = Math.floor(seconds / 3600)
        const m = Math.floor((seconds % 3600) / 60)
        const s = Math.floor(seconds % 60)
        if (h > 0) {
            return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
        }
        return `${m}:${s.toString().padStart(2, '0')}`
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-4 bg-gray-950">
            {/* Header */}
            <div className="mb-4">
                <h1 className="text-3xl font-bold text-white mb-1">
                    {movieTitle}
                </h1>
                <p className="text-gray-400 text-sm">Movie ID: {movieId}</p>
            </div>

            {/* Video Container */}
            <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl mb-4">
                <div data-vjs-player>
                    <video
                        ref={videoRef}
                        className="video-js vjs-big-play-centered"
                        playsInline
                        style={{
                            width: '100%',
                            height: 'auto',
                            aspectRatio: '16/9'
                        }}
                    />
                </div>

                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-red-500 mx-auto mb-4"></div>
                            <p className="text-white text-lg">Loading...</p>
                        </div>
                    </div>
                )}

                {/* Error Overlay */}
                {error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-90">
                        <div className="text-center p-6">
                            <div className="text-red-500 text-6xl mb-4">⚠️</div>
                            <p className="text-white text-xl mb-2">
                                Playback Error
                            </p>
                            <p className="text-gray-400">
                                {error.message || 'Failed to load video'}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Custom Controls Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {/* Playback Controls */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 text-sm uppercase">
                        Quick Controls
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={() => skipTime(-10)}
                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded transition"
                        >
                            ⏪ -10s
                        </button>
                        <button
                            onClick={togglePlay}
                            className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition font-semibold"
                        >
                            {isPlaying ? '⏸ Pause' : '▶ Play'}
                        </button>
                        <button
                            onClick={() => skipTime(10)}
                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded transition"
                        >
                            +10s ⏩
                        </button>
                        <button
                            onClick={() => skipTime(30)}
                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded transition"
                        >
                            +30s ⏩
                        </button>
                    </div>
                    <div className="mt-3 text-sm text-gray-400">
                        {formatTime(currentTime)} / {formatTime(duration)}
                    </div>
                </div>

                {/* Quality Selector */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 text-sm uppercase">
                        Quality
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {qualities.map((quality) => (
                            <button
                                key={quality.index}
                                onClick={() => changeQuality(quality.index)}
                                className={`px-4 py-2 rounded transition ${
                                    selectedQuality === quality.label
                                        ? 'bg-red-600 text-white'
                                        : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                                }`}
                            >
                                {quality.label}
                            </button>
                        ))}
                    </div>
                    <div className="mt-3 text-sm text-green-400">
                        Current: {stats.currentQuality}
                    </div>
                </div>
            </div>

            {/* Statistics */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
                <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
                    📊 Playback Statistics
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                    <StatCard
                        label="Quality"
                        value={stats.currentQuality}
                        color="green"
                    />
                    <StatCard
                        label="Bitrate"
                        value={stats.bitrate}
                        color="blue"
                    />
                    <StatCard
                        label="Buffer"
                        value={stats.buffer}
                        color="purple"
                    />
                    <StatCard
                        label="Bandwidth"
                        value={stats.bandwidth}
                        color="cyan"
                    />
                    <StatCard
                        label="Dropped"
                        value={stats.droppedFrames}
                        color="yellow"
                    />
                    <StatCard label="FPS" value={stats.fps} color="pink" />
                </div>
            </div>

            <style jsx>{`
                .video-js .vjs-big-play-button {
                    border-radius: 50%;
                    width: 90px;
                    height: 90px;
                    line-height: 90px;
                    border: none;
                    background: rgba(239, 68, 68, 0.95);
                    font-size: 48px;
                }
                .video-js .vjs-big-play-button:hover {
                    background: rgba(239, 68, 68, 1);
                }
            `}</style>
        </div>
    )
}

const StatCard = ({ label, value, color }) => {
    const colors = {
        green: 'text-green-400',
        blue: 'text-blue-400',
        purple: 'text-purple-400',
        cyan: 'text-cyan-400',
        yellow: 'text-yellow-400',
        pink: 'text-pink-400'
    }

    return (
        <div className="bg-gray-800 rounded-lg p-3">
            <div className="text-gray-400 text-xs mb-1">{label}</div>
            <div className={`${colors[color]} font-mono font-bold text-sm`}>
                {value}
            </div>
        </div>
    )
}

export default AdvancedVideoPlayer
