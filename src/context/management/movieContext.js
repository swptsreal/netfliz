import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState
} from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIES } from '../../api/graphql/movie'
import { FORM_KEYS } from '../../constants/formKeys'
import { getMovieMetadata } from '../../api/common/metadata'

const MovieContext = createContext()

export const useMovieContext = () => {
    const context = useContext(MovieContext)

    if (!context) {
        throw new Error('useMovieContext must be used within a MovieProvider')
    }

    return context
}

const MovieProvider = ({ children }) => {
    const { data, loading, error, refetch } = useQuery(GET_MOVIES, {
        variables: {
            page: 1,
            pageSize: 10,
            filter: null,
            sort: null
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
            movies: data?.getAllMovie,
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
