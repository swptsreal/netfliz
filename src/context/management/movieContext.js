import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_FILTER } from '../../api/graphql/movie'
import { FORM_KEYS } from '../../constants/formKeys'
import { getMovieMetadata } from '../../api/common/metadata'
import { useSearchParams } from 'react-router-dom'

const MovieContext = createContext()

export const useMovieContext = () => {
    const context = useContext(MovieContext)

    if (!context) {
        throw new Error('useMovieContext must be used within a MovieProvider')
    }

    return context
}

const MovieProvider = ({ children }) => {
    const [searchParams] = useSearchParams()
    const { data, loading, refetch } = useQuery(GET_MOVIES_BY_FILTER, {
        variables: {
            request: {
                genres: searchParams.get('genres')?.split(',') || [],
                countries: searchParams.get('countries')?.split(',') || [],
                languages: searchParams.get('languages')?.split(',') || [],
                year: searchParams.get('year') ?? null,
                rating: searchParams.get('rating') ?? null,
                rated: searchParams.get('rated') ?? null,
                type: searchParams.get('type') ?? null,
                title: searchParams.get('title') ?? null,
                page: searchParams.get('page') || 1,
                pageSize: searchParams.get('pageSize') || 20
            }
        }
    })
    const [modalMode, setModalMode] = useState(FORM_KEYS.CREATE)
    const [currentMovie, setCurrentMovie] = useState({})
    const [openEditModal, setOpenEditModal] = useState(false)
    const [movieMetadata, setMovieMetadata] = useState({})

    useEffect(() => {
        loadMovieMetadata()
    }, [])

    const changeEditModalState = (value) => {
        setCurrentMovie(value)
        setOpenEditModal(!openEditModal)
    }

    const loadMovieMetadata = () => {
        getMovieMetadata().then(({ data }) => {
            setMovieMetadata(data)
        })
    }

    const contextValue = useMemo(() => {
        return {
            movies: data?.getMoviesByFilter,
            loadingMovie: loading,
            refetchMovies: refetch,
            openEditModal,
            changeEditModalState,
            currentMovie,
            setCurrentMovie,
            modalMode,
            setModalMode,
            movieGenres: movieMetadata?.genres,
            movieCountries: movieMetadata?.countries,
            movieLanguages: movieMetadata?.languages,
            movieRated: movieMetadata?.rated,
            movieType: movieMetadata?.type,
            movieMetadata
        }
    }, [
        data,
        loading,
        refetch,
        openEditModal,
        currentMovie,
        modalMode,
        movieMetadata
    ])

    return (
        <MovieContext.Provider value={contextValue}>
            {children}
        </MovieContext.Provider>
    )
}

export default MovieProvider
