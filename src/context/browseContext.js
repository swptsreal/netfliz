import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState
} from 'react'
import { useAuthedContext } from './authedContext'
import { useAppContext } from './appContext'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_GENRES } from '../api/graphql/movie'
import { getConfigActive } from '../api/common/config'
import { getMovieGenres } from '../api/common/genres'

const BrowseContext = createContext({})
export const useBrowseContext = () => useContext(BrowseContext)

const BrowseContextProvider = ({ children }) => {
    const { authedUser } = useAuthedContext()
    const { isRequesting, changeRequesting } = useAppContext()
    const [configActive, setConfigActive] = useState(null)
    const [movieGenres, setMovieGenres] = useState([])
    const [todayGenres, setTodayGenres] = useState([])

    const skipLoadMovies = useMemo(() => {
        return !authedUser || !todayGenres?.length > 0
    }, [authedUser, todayGenres])

    const { data: dataMovieByGenres, loading: loadingMovieByGenres } = useQuery(
        GET_MOVIES_BY_GENRES,
        {
            variables: {
                request: {
                    genres: todayGenres,
                    limit: 20
                }
            },
            onCompleted: (data) => {
                changeRequesting(false)
            },
            skip: skipLoadMovies
        }
    )

    useEffect(() => {
        if (authedUser) {
            loadConfigActive()
            loadMovieGenres()
        }
    }, [authedUser])

    useEffect(() => {
        if (loadingMovieByGenres) {
            changeRequesting(true)
        }
    }, [loadingMovieByGenres])

    const loadConfigActive = () => {
        getConfigActive().then(({ data }) => {
            if (data?.config) {
                const config = JSON.parse(data.config)
                setConfigActive(config)
                setTodayGenres(config?.todayGenres)
            }
        })
    }

    const loadMovieGenres = () => {
        getMovieGenres().then(({ data }) => {
            if (data) {
                setMovieGenres(data)
            }
        })
    }

    const contextValue = useMemo(() => {
        return {
            movieByGenres: dataMovieByGenres?.getMoviesByGenres,
            movieGenres
        }
    }, [dataMovieByGenres, movieGenres])

    return (
        !isRequesting &&
        !loadingMovieByGenres && (
            <BrowseContext.Provider value={contextValue}>
                {children}
            </BrowseContext.Provider>
        )
    )
}

export default BrowseContextProvider
