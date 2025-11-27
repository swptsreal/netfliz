import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getMovieMetadata } from '../../api/common/metadata'

const MovieManagementContext = createContext(null)

export const useMovieManagementContext = () => {
    const context = useContext(MovieManagementContext)
    if (!context) {
        throw new Error(
            'useMovieManagementContext must be used within a MovieManagementProvider'
        )
    }
    return context
}

const MovieManagementContextProvider = ({ children }) => {
    const [movieMetadata, setMovieMetadata] = useState({})

    useEffect(() => {
        loadMovieMetadata()
    }, [])

    const loadMovieMetadata = () => {
        getMovieMetadata().then(({ data }) => {
            setMovieMetadata(data)
        })
    }
    const contextValue = useMemo(() => {
        return {
            movieGenres: movieMetadata?.genres,
            movieCountries: movieMetadata?.countries,
            movieLanguages: movieMetadata?.languages,
            movieRated: movieMetadata?.rated,
            movieType: movieMetadata?.type,
            movieMetadata
        }
    }, [movieMetadata])

    return (
        <MovieManagementContext.Provider value={contextValue}>
            {children}
        </MovieManagementContext.Provider>
    )
}

export default MovieManagementContextProvider
