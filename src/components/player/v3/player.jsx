import React, { useEffect, useRef, useState } from 'react'
import 'video.js/dist/video-js.css'
import {
    FullscreenIcon,
    PauseIcon,
    PipIcon,
    PlayIcon,
    SkipBackIcon,
    SkipForwardIcon,
    VolumeIcon
} from './icon'
import QualitySelector from './quality'
import PlaybackSpeed from './playback'
import SubtitleSelector from './subtitle'
import VolumeSlider from './volume'
import ProgressBar from './progress'
import videojs from 'video.js'
import './player.css'
import ResumePopup from './resume'

const JWPlayer = ({
    src,
    poster,
    autoplay = false,
    className = '',
    videoId
}) => {
    const videoRef = useRef(null)
    const playerRef = useRef(null)
    const containerRef = useRef(null)
    const [isPlaying, setIsPlaying] = useState(false)
    const [currentTime, setCurrentTime] = useState(0)
    const [duration, setDuration] = useState(0)
    const [volume, setVolume] = useState(1)
    const [isMuted, setIsMuted] = useState(false)
    const [isFullscreen, setIsFullscreen] = useState(false)
    const [showControls, setShowControls] = useState(true)
    const [isLoading, setIsLoading] = useState(true)
    const [playbackRate, setPlaybackRate] = useState(1)
    const [qualities, setQualities] = useState([])
    const [currentQuality, setCurrentQuality] = useState('Auto')
    const [buffered, setBuffered] = useState(0)
    const [subtitles] = useState([
        { label: 'English', src: '' },
        { label: 'Vietnamese', src: '' }
    ])
    const [currentSubtitle, setCurrentSubtitle] = useState(null)
    const [showResumePopup, setShowResumePopup] = useState(false)
    const [savedProgress, setSavedProgress] = useState(null)
    const controlsTimeoutRef = useRef(null)
    const saveProgressIntervalRef = useRef(null)

    // Generate unique video ID if not provided
    const uniqueVideoId = videoId || `video_${btoa(src).slice(0, 20)}`
    const storageKey = `video_progress_${uniqueVideoId}`

    // Load saved progress
    useEffect(() => {
        const loadSavedProgress = () => {
            try {
                const saved = localStorage.getItem(storageKey)
                if (saved) {
                    const data = JSON.parse(saved)
                    const now = Date.now()
                    const oneDay = 24 * 60 * 60 * 1000

                    // Check if saved within 1 day and not at the end
                    if (
                        now - data.timestamp < oneDay &&
                        data.time > 5 &&
                        data.time < data.duration - 30
                    ) {
                        setSavedProgress(data)
                        setShowResumePopup(true)
                    } else {
                        // Clear old data
                        localStorage.removeItem(storageKey)
                    }
                }
            } catch (error) {
                console.error('Error loading progress:', error)
            }
        }

        loadSavedProgress()
    }, [storageKey])

    // Save progress periodically
    useEffect(() => {
        if (!playerRef.current || duration === 0) return

        const saveProgress = () => {
            const time = playerRef.current.currentTime()
            // Don't save if at the beginning or near the end
            if (time > 5 && time < duration - 30) {
                try {
                    localStorage.setItem(
                        storageKey,
                        JSON.stringify({
                            time: time,
                            duration: duration,
                            timestamp: Date.now()
                        })
                    )
                } catch (error) {
                    console.error('Error saving progress:', error)
                }
            }
        }

        // Save every 10 seconds
        saveProgressIntervalRef.current = setInterval(saveProgress, 10000)

        // Save on page unload
        const handleBeforeUnload = () => {
            saveProgress()
        }
        window.addEventListener('beforeunload', handleBeforeUnload)

        return () => {
            if (saveProgressIntervalRef.current) {
                clearInterval(saveProgressIntervalRef.current)
            }
            window.removeEventListener('beforeunload', handleBeforeUnload)
            saveProgress()
        }
    }, [duration, storageKey])

    const handleResumeVideo = () => {
        if (savedProgress && playerRef.current) {
            playerRef.current.currentTime(savedProgress.time)
            setShowResumePopup(false)
            playerRef.current.play()
        }
    }

    const handleStartOver = () => {
        if (playerRef.current) {
            playerRef.current.currentTime(0)
            setShowResumePopup(false)
            localStorage.removeItem(storageKey)
            playerRef.current.play()
        }
    }

    const handleClosePopup = () => {
        setShowResumePopup(false)
    }

    useEffect(() => {
        if (!videoRef.current || !videojs) return

        const player = videojs(videoRef.current, {
            controls: false,
            autoplay: autoplay,
            preload: 'auto',
            fluid: false,
            poster: poster,
            html5: {
                vhs: {
                    overrideNative: true,
                    enableLowInitialPlaylist: true,
                    fastQualityChange: true,
                    smoothQualityChange: true,
                    limitRenditionByPlayerDimensions: false
                },
                nativeVideoTracks: false,
                nativeAudioTracks: false,
                nativeTextTracks: false
            }
        })

        playerRef.current = player

        player.src({
            src: src,
            type: src.includes('.m3u8') ? 'application/x-mpegURL' : 'video/mp4'
        })

        player.on('loadedmetadata', () => {
            setDuration(player.duration())
            setIsLoading(false)

            if (player.qualityLevels) {
                const qualityLevels = player.qualityLevels()
                const levels = []

                for (let i = 0; i < qualityLevels.length; i++) {
                    levels.push({
                        height: qualityLevels[i].height,
                        width: qualityLevels[i].width,
                        bitrate: qualityLevels[i].bitrate,
                        index: i
                    })
                }

                setQualities(levels)
            }
        })

        player.on('timeupdate', () => {
            setCurrentTime(player.currentTime())
            if (player.buffered().length > 0) {
                setBuffered(player.buffered().end(0))
            }
        })

        player.on('play', () => {
            setIsPlaying(true)
            setIsLoading(false)
        })

        player.on('pause', () => {
            setIsPlaying(false)
        })

        player.on('waiting', () => {
            setIsLoading(true)
        })

        player.on('canplay', () => {
            setIsLoading(false)
        })

        player.on('volumechange', () => {
            setVolume(player.volume())
            setIsMuted(player.muted())
        })

        return () => {
            if (playerRef.current) {
                playerRef.current.dispose()
            }
        }
    }, [src, autoplay, poster])

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement)
        }

        document.addEventListener('fullscreenchange', handleFullscreenChange)
        return () =>
            document.removeEventListener(
                'fullscreenchange',
                handleFullscreenChange
            )
    }, [])

    const togglePlay = () => {
        if (!playerRef.current) return
        if (isPlaying) {
            playerRef.current.pause()
        } else {
            playerRef.current.play()
        }
    }

    const handleSeek = (time) => {
        if (!playerRef.current) return
        playerRef.current.currentTime(time)
    }

    const handleVolumeChange = (value) => {
        if (!playerRef.current) return
        playerRef.current.volume(value)
        if (value === 0) {
            playerRef.current.muted(true)
        } else if (isMuted) {
            playerRef.current.muted(false)
        }
    }

    const toggleMute = () => {
        if (!playerRef.current) return
        playerRef.current.muted(!isMuted)
    }

    const toggleFullscreen = () => {
        const container = containerRef.current
        if (!isFullscreen) {
            if (container.requestFullscreen) {
                container.requestFullscreen()
            } else if (container.webkitRequestFullscreen) {
                container.webkitRequestFullscreen()
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen()
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen()
            }
        }
    }

    const togglePip = async () => {
        if (!videoRef.current) return
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture()
            } else {
                await videoRef.current.requestPictureInPicture()
            }
        } catch (error) {
            console.error('PiP error:', error)
        }
    }

    const handlePlaybackRateChange = (rate) => {
        if (!playerRef.current) return
        playerRef.current.playbackRate(rate)
        setPlaybackRate(rate)
    }

    const handleQualityChange = (index) => {
        if (!playerRef.current || !playerRef.current.qualityLevels) return

        const qualityLevels = playerRef.current.qualityLevels()

        if (index === -1) {
            for (let i = 0; i < qualityLevels.length; i++) {
                qualityLevels[i].enabled = true
            }
            setCurrentQuality('Auto')
        } else {
            for (let i = 0; i < qualityLevels.length; i++) {
                qualityLevels[i].enabled = i === index
            }
            setCurrentQuality(`${qualities[index].height}p`)
        }
    }

    const skip = (seconds) => {
        if (!playerRef.current) return
        const newTime = Math.max(
            0,
            Math.min(duration, playerRef.current.currentTime() + seconds)
        )
        playerRef.current.currentTime(newTime)
    }

    const formatTime = (seconds) => {
        if (isNaN(seconds)) return '0:00'
        const mins = Math.floor(seconds / 60)
        const secs = Math.floor(seconds % 60)
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    const handleMouseMove = () => {
        setShowControls(true)
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current)
        }
        controlsTimeoutRef.current = setTimeout(() => {
            if (isPlaying) setShowControls(false)
        }, 3000)
    }

    return (
        <div
            ref={containerRef}
            className={`relative bg-black overflow-hidden rounded-2xl shadow-2xl ${className}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => isPlaying && setShowControls(false)}
            style={{ aspectRatio: '16/9' }}
        >
            {showResumePopup && savedProgress && (
                <ResumePopup
                    savedTime={savedProgress.time}
                    duration={savedProgress.duration}
                    onResume={handleResumeVideo}
                    onStartOver={handleStartOver}
                    onClose={handleClosePopup}
                />
            )}
            <div data-vjs-player>
                <video
                    ref={videoRef}
                    className="video-js w-full h-full"
                    playsInline
                    webkit-playsinline
                    preload="metadata"
                />
            </div>

            {/* Loading Spinner */}
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                </div>
            )}

            {/* Big Play Button */}
            {!isPlaying && !isLoading && (
                <div
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    onClick={togglePlay}
                >
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-2xl">
                        <div className="w-10 h-10 text-white ml-1">
                            <PlayIcon />
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Controls */}
            <div
                className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-300 ${
                    showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
                }`}
            >
                {/* Progress Bar */}
                <ProgressBar
                    currentTime={currentTime}
                    duration={duration}
                    onSeek={handleSeek}
                    buffered={buffered}
                />

                {/* Control Buttons */}
                <div className="flex items-center justify-between px-4 pb-4">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={togglePlay}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                            <div className="w-5 h-5">
                                {isPlaying ? <PauseIcon /> : <PlayIcon />}
                            </div>
                        </button>

                        <button
                            onClick={() => skip(-10)}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                            <div className="w-5 h-5">
                                <SkipBackIcon />
                            </div>
                        </button>

                        <button
                            onClick={() => skip(10)}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                            <div className="w-5 h-5">
                                <SkipForwardIcon />
                            </div>
                        </button>

                        <div className="flex items-center">
                            <button
                                onClick={toggleMute}
                                className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                            >
                                <div className="w-5 h-5">
                                    <VolumeIcon
                                        muted={isMuted}
                                        volume={volume}
                                    />
                                </div>
                            </button>
                            <VolumeSlider
                                volume={volume}
                                onChange={handleVolumeChange}
                                isMuted={isMuted}
                            />
                        </div>

                        <span className="text-white text-sm font-medium ml-2">
                            {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <SubtitleSelector
                            subtitles={subtitles}
                            currentSubtitle={currentSubtitle}
                            onChange={setCurrentSubtitle}
                        />

                        <PlaybackSpeed
                            currentSpeed={playbackRate}
                            onChange={handlePlaybackRateChange}
                        />

                        <QualitySelector
                            qualities={qualities}
                            currentQuality={currentQuality}
                            onChange={handleQualityChange}
                        />

                        <button
                            onClick={togglePip}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                            <div className="w-5 h-5">
                                <PipIcon />
                            </div>
                        </button>

                        <button
                            onClick={toggleFullscreen}
                            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/20 rounded-lg transition-all"
                        >
                            <div className="w-5 h-5">
                                <FullscreenIcon isFullscreen={isFullscreen} />
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default JWPlayer
