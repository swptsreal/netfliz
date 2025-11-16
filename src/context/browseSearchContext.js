import { createContext, useContext, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_FILTER } from '../api/graphql/movie'
import { useSearchParams } from 'react-router-dom'

const BrowseSearchContext = createContext({})
export const useBrowseSearchContext = () => useContext(BrowseSearchContext)

const BrowseSearchContextProvider = ({ children }) => {
    const [searchParams] = useSearchParams()
    const params = Object.fromEntries([...searchParams])

    const genreFilter = useMemo(() => {
        return params?.genres?.split(',') || []
    }, [params?.genres])

    const countryFilter = useMemo(() => {
        return params?.countries?.split(',') || []
    }, [params?.countries])

    const languageFilter = useMemo(() => {
        return params?.languages?.split(',') || []
    }, [params?.languages])

    const [filterRequest, setFilterRequest] = useState({
        genres: genreFilter,
        countries: countryFilter,
        languages: languageFilter,
        year: params?.year,
        rating: params?.rating,
        rated: params?.rated,
        type: params?.type,
        page: 0,
        pageSize: 32
    })

    const changeFilterRequest = (filter) => {
        setFilterRequest({
            ...filterRequest,
            ...filter
        })
    }

    const {
        data: dataMovies,
        loading: loadingMovies,
        refetchQuery: fetchDataMovies
    } = useQuery(GET_MOVIES_BY_FILTER, {
        request: filterRequest
    })

    const contextValue = useMemo(() => {
        return {
            dataMovies: dataMovies?.getMoviesByFilter,
            loadingMovies,
            fetchDataMovies,
            changeFilterRequest
        }
    }, [dataMovies, loadingMovies])

    return (
        <BrowseSearchContext.Provider value={contextValue}>
            {children}
        </BrowseSearchContext.Provider>
    )
}

export default BrowseSearchContextProvider
