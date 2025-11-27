import React, { useEffect, useRef } from 'react'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import './videojs-netflix.css'
import 'videojs-playlist/dist/videojs-playlist'
import 'videojs-hotkeys'

const VideoPlayer = ({ ref, options, onEnded }) => {
    const videoRef = useRef(null)

    useEffect(() => {
        if (!ref?.current) {
            const player = videojs(videoRef.current, options, () => {
                console.log('Player is ready')
            })

            // Load plugins
            player.playlist(options.playlist)
            player.hotkeys(options.hotkeys)

            player.on('ended', () => {
                onEnded?.()
            })

            ref.current = player
        }

        return () => {
            if (ref?.current) {
                ref.current.dispose()
                ref.current = null
            }
        }
    }, [options])

    return <video ref={videoRef} className="video-js vjs-default-skin" />
}

export default VideoPlayer
