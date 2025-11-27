import MovieEpisodeContextProvider from '../../../context/management/movieEpisodeContext'
import MovieEpisodeContent from './content'
import MovieManagementContextProvider from '../../../context/management/movieManagementContext'

const MovieEpisodeManagement = () => {
    return (
        <MovieManagementContextProvider>
            <MovieEpisodeContextProvider>
                <MovieEpisodeContent />
            </MovieEpisodeContextProvider>
        </MovieManagementContextProvider>
    )
}

export default MovieEpisodeManagement
