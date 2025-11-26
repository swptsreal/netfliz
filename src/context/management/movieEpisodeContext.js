import { createContext, useContext, useMemo } from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIE_EPISODES } from '../../api/graphql/movieEpisode'
import { useSearchParams } from 'react-router-dom'

const MovieEpisodeContext = createContext(null)

export const useMovieEpisodeContext = () => {
    const context = useContext(MovieEpisodeContext)
    if (!context) {
        throw new Error(
            'useMovieEpisodeContext must be used within a MovieEpisodeProvider'
        )
    }
    return context
}

const MovieEpisodeContextProvider = ({ children }) => {
    const [searchParams] = useSearchParams()
    const movieId = useMemo(() => {
        return searchParams.get('movieId')
    }, [searchParams])

    const { data, loading, error } = useQuery(GET_MOVIE_EPISODES, {
        variables: {
            movieId: movieId,
            page: 0,
            pageSize: 20
        },
        skip: !movieId
    })

    const contextValue = useMemo(() => {
        return {
            data
        }
    }, [data])

    return (
        <MovieEpisodeContext.Provider value={contextValue}>
            {children}
        </MovieEpisodeContext.Provider>
    )
}

export default MovieEpisodeContextProvider
