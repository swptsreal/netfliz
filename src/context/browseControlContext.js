import { createContext, useContext, useMemo, useRef, useState } from 'react'

const BrowseControlContext = createContext({})
export const useBrowseControlContext = () => useContext(BrowseControlContext)

const BrowseControlContextProvider = ({ children }) => {
    const [currentMovie, setCurrentMovie] = useState(null)
    const [openModal, setOpenModal] = useState(false)

    const [moviePlaying, setMoviePlaying] = useState(null)
    const [trailerPlaying, setTrailerPlaying] = useState(false)
    const [trailerMuted, setTrailerMuted] = useState(false)
    const playerRef = useRef(null)

    console.log('current movie', currentMovie)
    console.log('movie playing', moviePlaying)

    const contextValue = useMemo(() => {
        return {
            currentMovie,
            setCurrentMovie,
            openModal,
            setOpenModal,
            trailerPlaying,
            setTrailerPlaying,
            trailerMuted,
            setTrailerMuted,
            moviePlaying,
            setMoviePlaying,
            playerRef
        }
    }, [
        currentMovie,
        openModal,
        trailerPlaying,
        moviePlaying,
        trailerMuted,
        playerRef
    ])

    return (
        <BrowseControlContext.Provider value={contextValue}>
            {children}
        </BrowseControlContext.Provider>
    )
}

export default BrowseControlContextProvider
