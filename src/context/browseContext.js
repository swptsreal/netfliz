import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuthedContext } from './authedContext'
import Page403 from '../common/error/Page403'
import { useAppContext } from './appContext'
import { useQuery } from '@apollo/client'
import { GET_MOVIE_BY_CATEGORY, GET_MOVIES_BY_GENRES } from '../api/graphql/movie'
import { getConfigActive } from '../api/common/config'

const BrowseContext = createContext({})

export const useBrowseContext = () => useContext(BrowseContext)

const queryMovieByGenre = (genres = [], skip) => {
    return useQuery(GET_MOVIES_BY_GENRES, {
        variables: {
            request: {
                genres,
                page: 0,
                pageSize: 20
            }
        },
        skip
    })
}

const BrowseContextProvider = ({ children }) => {
    const { authedUser } = useAuthedContext()
    const { isRequesting } = useAppContext()
    const { changeRequesting } = useAppContext()
    const {
        data: movieData,
        loading: movieLoading,
        error: movieError
    } = useQuery(GET_MOVIE_BY_CATEGORY, {
        skip: !authedUser
    })

    const [configActive, setConfigActive] = useState(null)
    const [todayGenres, setTodayGenres] = useState([])

    const { data: dataAnimation, loading: loadingAnimation } =
        queryMovieByGenre(['animation'])
    const { data: dataAction, loading: loadingAction } = queryMovieByGenre(
        ['action'],
        !authedUser
    )
    const { data: dataRomance, loading: loadingRomance } = queryMovieByGenre(
        ['romance'],
        !authedUser
    )
    const { data: dataScience, loading: loadingScience } = queryMovieByGenre(
        ['sci-fi'],
        !authedUser
    )
    const { data: dataDrama, loading: loadingDrama } = queryMovieByGenre(
        ['drama'],
        !authedUser
    )

    useEffect(() => {
        if (authedUser) {
            loadConfigActive()
            loadingScreen()
        }
    }, [authedUser])

    useEffect(() => {
        if (movieLoading) {
            changeRequesting(true)
        }
    }, [movieLoading])

    const loadingScreen = () => {
        const delayFn = setTimeout(() => {
            changeRequesting(false)
        }, 500)

        return () => {
            clearTimeout(delayFn)
        }
    }

    const loadConfigActive = () => {
        getConfigActive().then(({ data }) => {
            if (data?.config) {
                const config = JSON.parse(data.config)
                setConfigActive(config)
                setTodayGenres(config?.todayGenres)
            }
        })
    }

    console.log('todayGenres', todayGenres)

    const contextValue = useMemo(() => {
        return {
            movieByCategory: movieData?.getMovieByCategory,
            movieLoading,
            movieError
        }
    }, [movieData, movieLoading, movieError])

    return (
        !isRequesting &&
        !movieLoading &&
        !movieError &&
        (authedUser ? (
            <BrowseContext.Provider value={contextValue}>
                {children}
            </BrowseContext.Provider>
        ) : (
            <Page403 />
        ))
    )
}

export default BrowseContextProvider
