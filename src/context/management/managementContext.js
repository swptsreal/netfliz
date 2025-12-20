import { createContext, useContext, useMemo } from 'react'
import useLocalStorage from '../../utils/useLocalStorage'

const MainManagementContext = createContext(null)
export const useMainManagementContext = () => useContext(MainManagementContext)

const MainManagementContextProvider = ({ children }) => {
    const [moviesUploading, setMoviesUploading] = useLocalStorage(
        'moviesUploading',
        []
    )

    const addMovieUploading = (movie) => {
        setMoviesUploading((prev) => {
            if (prev.find((p) => p.id === movie.id)) {
                return prev
            }
            return [...prev, movie]
        })
    }

    const contextValue = useMemo(() => {
        return {
            moviesUploading,
            addMovieUploading
        }
    }, [moviesUploading])

    return (
        <MainManagementContext.Provider value={contextValue}>
            {children}
        </MainManagementContext.Provider>
    )
}

export default MainManagementContextProvider
