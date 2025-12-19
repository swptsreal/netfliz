import { playerTypes } from './Type';

export const playerActions = {
    // Player Controls
    play: () => ({
        type: playerTypes.PLAY
    }),
    
    pause: () => ({
        type: playerTypes.PAUSE
    }),
    
    togglePlay: () => ({
        type: playerTypes.TOGGLE_PLAY
    }),
    
    setCurrentTime: (time) => ({
        type: playerTypes.SET_CURRENT_TIME,
        time
    }),
    
    setDuration: (duration) => ({
        type: playerTypes.SET_DURATION,
        duration
    }),
    
    setVolume: (volume) => ({
        type: playerTypes.SET_VOLUME,
        volume
    }),
    
    toggleMute: () => ({
        type: playerTypes.TOGGLE_MUTE
    }),
    
    toggleFullscreen: () => ({
        type: playerTypes.TOGGLE_FULLSCREEN
    }),
    
    togglePip: () => ({
        type: playerTypes.TOGGLE_PIP
    }),
    
    setPlaybackRate: (rate) => ({
        type: playerTypes.SET_PLAYBACK_RATE,
        rate
    }),
    
    // Media Management
    setCurrentMedia: (media) => ({
        type: playerTypes.SET_CURRENT_MEDIA,
        media
    }),
    
    setPlaylist: (playlist) => ({
        type: playerTypes.SET_PLAYLIST,
        playlist
    }),
    
    playNext: () => ({
        type: playerTypes.PLAY_NEXT
    }),
    
    playPrevious: () => ({
        type: playerTypes.PLAY_PREVIOUS
    }),
    
    closePlayer: () => ({
        type: playerTypes.CLOSE_PLAYER
    })
};

export default playerActions;
