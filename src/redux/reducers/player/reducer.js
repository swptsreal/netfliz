import { playerTypes } from '../../actions/player/Type';

const initialState = {
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  isMuted: false,
  volume: 1,
  isFullscreen: false,
  isPip: false,
  playbackRate: 1,
  currentMedia: null,
  playlist: [],
  isPlayerOpen: false,
};

const playerReducer = (state = initialState, action) => {
  switch (action.type) {
    case playerTypes.PLAY:
      return {
        ...state,
        isPlaying: true,
      };

    case playerTypes.PAUSE:
      return {
        ...state,
        isPlaying: false,
      };

    case playerTypes.TOGGLE_PLAY:
      return {
        ...state,
        isPlaying: !state.isPlaying,
      };

    case playerTypes.SET_CURRENT_TIME:
      return {
        ...state,
        currentTime: action.time,
      };

    case playerTypes.SET_DURATION:
      return {
        ...state,
        duration: action.duration,
      };

    case playerTypes.SET_VOLUME:
      return {
        ...state,
        volume: action.volume,
        isMuted: action.volume === 0,
      };

    case playerTypes.TOGGLE_MUTE:
      return {
        ...state,
        isMuted: !state.isMuted,
      };

    case playerTypes.TOGGLE_FULLSCREEN:
      return {
        ...state,
        isFullscreen: !state.isFullscreen,
      };

    case playerTypes.TOGGLE_PIP:
      return {
        ...state,
        isPip: !state.isPip,
      };

    case playerTypes.SET_PLAYBACK_RATE:
      return {
        ...state,
        playbackRate: action.rate,
      };

    case playerTypes.SET_CURRENT_MEDIA:
      return {
        ...state,
        currentMedia: action.media,
        isPlayerOpen: true,
        isPlaying: true,
      };

    case playerTypes.SET_PLAYLIST:
      return {
        ...state,
        playlist: action.playlist,
      };

    case playerTypes.PLAY_NEXT: {
      if (state.playlist.length === 0) return state;
      
      const currentIndex = state.playlist.findIndex(
        (item) => item.id === state.currentMedia?.id
      );
      
      if (currentIndex < state.playlist.length - 1) {
        return {
          ...state,
          currentMedia: state.playlist[currentIndex + 1],
          currentTime: 0,
          isPlaying: true,
        };
      }
      return state;
    }

    case playerTypes.PLAY_PREVIOUS: {
      if (state.playlist.length === 0) return state;
      
      const currentIndex = state.playlist.findIndex(
        (item) => item.id === state.currentMedia?.id
      );
      
      if (currentIndex > 0) {
        return {
          ...state,
          currentMedia: state.playlist[currentIndex - 1],
          currentTime: 0,
          isPlaying: true,
        };
      }
      return state;
    }

    case playerTypes.CLOSE_PLAYER:
      return {
        ...state,
        isPlayerOpen: false,
        isPlaying: false,
        currentTime: 0,
      };

    default:
      return state;
  }
};

export default playerReducer;
