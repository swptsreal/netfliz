import React, { useRef } from 'react'
import JWPlayer from './player'
import { useDispatch, useSelector } from 'react-redux'
import playerActions from '../../../redux/actions/player/Action'

const GlobalPlayer = () => {
    const dispatch = useDispatch()
    const playerContainerRef = useRef(null)
    const { currentMedia, isPlaying, isPlayerOpen } = useSelector(
        (state) => state.player
    )

    if (!currentMedia?.url || !isPlayerOpen) {
        return null
    }

    const handleClose = () => {
        dispatch(playerActions.pause())
        dispatch(playerActions.closePlayer())
    }

    return (
        <div
            ref={playerContainerRef}
            className={`fixed inset-0 z-[9999] bg-black transition-opacity duration-300 ${
                isPlayerOpen
                    ? 'opacity-100 pointer-events-auto'
                    : 'opacity-0 pointer-events-none'
            }`}
        >
            <div className="w-full h-full">
                <JWPlayer
                    src={currentMedia.url}
                    autoplay={isPlaying}
                    media={currentMedia}
                    onClose={handleClose}
                />
            </div>
        </div>
    )
}

export default GlobalPlayer
