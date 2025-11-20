import { createContext, useContext, useMemo } from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_FILTER } from '../api/graphql/movie'
import { useSearchParams } from 'react-router-dom'

const BrowseSearchContext = createContext({})
export const useBrowseSearchContext = () => useContext(BrowseSearchContext)

const BrowseSearchContextProvider = ({ children }) => {
    const [searchParams] = useSearchParams()

    const {
        data: dataMovies,
        loading: loadingMovies,
        refetchQuery: fetchDataMovies
    } = useQuery(GET_MOVIES_BY_FILTER, {
        variables: {
            request: {
                genres: searchParams.get('genres')?.split(',') || [],
                countries: searchParams.get('countries')?.split(',') || [],
                languages: searchParams.get('languages')?.split(',') || [],
                year: searchParams.get('year') ?? null,
                rating: searchParams.get('rating') ?? null,
                rated: searchParams.get('rated') ?? null,
                type: searchParams.get('type') ?? null,
                page: searchParams.get('page') || 1,
                pageSize: searchParams.get('pageSize') || 32
            }
        }
    })

    const contextValue = useMemo(() => {
        return {
            dataMovies: dataMovies?.getMoviesByFilter,
            loadingMovies,
            fetchDataMovies
        }
    }, [dataMovies, loadingMovies])

    return (
        <BrowseSearchContext.Provider value={contextValue}>
            {children}
        </BrowseSearchContext.Provider>
    )
}

export default BrowseSearchContextProvider
