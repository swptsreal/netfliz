import { createContext, useContext, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import {
    GET_MOVIE_EPISODES,
    SUGGEST_EPISODE_NUMBER
} from '../../api/graphql/movieEpisode'
import { useSearchParams } from 'react-router-dom'
import { GET_MOVIE_BY_ID } from '../../api/graphql/movie'
import { FORM_KEYS } from '../../constants/formKeys'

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
    const [formMode, setFormMode] = useState(FORM_KEYS.NONE)
    const [formData, setFormData] = useState({})
    const [movieUploading, setMovieUploading] = useState(false)

    const movieId = useMemo(() => {
        return searchParams.get('movieId')
    }, [searchParams])

    const { data: dataMovie, loading: loadingMovie } = useQuery(
        GET_MOVIE_BY_ID,
        {
            variables: {
                id: movieId
            },
            skip: !movieId
        }
    )

    const {
        data: dataEpisodes,
        loading: loadingEpisodes,
        refetch: refetchEpisodes
    } = useQuery(GET_MOVIE_EPISODES, {
        variables: {
            movieId: movieId,
            page: 0,
            pageSize: 20
        },
        skip: !movieId
    })

    const {
        data: dataSuggest,
        loading: loadingSuggest,
        refetch: refetchSuggest
    } = useQuery(SUGGEST_EPISODE_NUMBER, {
        variables: {
            movieId: movieId
        },
        skip: !movieId
    })

    const contextValue = useMemo(() => {
        return {
            dataEpisodes: dataEpisodes?.getMovieEpisodes,
            loadingEpisodes,
            refetchEpisodes,
            dataMovie: dataMovie?.getMovieById,
            loadingMovie,
            dataSuggest: dataSuggest?.suggestEpisodeNumber,
            loadingSuggest,
            refetchSuggest,
            formMode,
            setFormMode,
            formData,
            setFormData,
            movieUploading,
            setMovieUploading
        }
    }, [
        dataEpisodes,
        loadingEpisodes,
        dataMovie,
        formMode,
        formData,
        movieUploading
    ])

    return (
        <MovieEpisodeContext.Provider value={contextValue}>
            {children}
        </MovieEpisodeContext.Provider>
    )
}

export default MovieEpisodeContextProvider
