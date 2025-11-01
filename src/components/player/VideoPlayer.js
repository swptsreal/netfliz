import React, { useEffect, useRef } from 'react'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'
import './videojs-netflix.css'
import 'videojs-playlist/dist/videojs-playlist'
import 'videojs-hotkeys'
import { useBrowseContext } from '../../context/browseContext'

const VideoPlayer = ({ options, onEnded }) => {
    const videoRef = useRef(null)
    const { playerRef } = useBrowseContext()

    useEffect(() => {
        if (!playerRef?.current) {
            const player = videojs(videoRef.current, options, () => {
                console.log('Player is ready')
            })

            // Load plugins
            player.playlist(options.playlist)
            player.hotkeys(options.hotkeys)

            player.on('ended', () => {
                onEnded?.()
            })

            playerRef.current = player
        }

        return () => {
            if (playerRef?.current) {
                playerRef.current.dispose()
                playerRef.current = null
            }
        }
    }, [options])

    return <video ref={videoRef} className="video-js vjs-default-skin" />
}

export default VideoPlayer
