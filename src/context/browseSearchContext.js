import { createContext, useContext, useMemo } from 'react'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_FILTER } from '../api/graphql/movie'

const BrowseSearchContext = createContext({})
export const useBrowseSearchContext = () => useContext(BrowseSearchContext)

const BrowseSearchContextProvider = ({ children }) => {
    const {
        data: dataMovies,
        loading: loadingMovies,
        refetch: fetchDataMovies
    } = useQuery(GET_MOVIES_BY_FILTER, {
        variables: {
            request: {
                page: 0,
                pageSize: 32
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
