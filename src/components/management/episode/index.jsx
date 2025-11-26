import MovieEpisodeContextProvider from '../../../context/management/movieEpisodeContext'
import MovieEpisodeTable from './table'

const MovieEpisodeManagement = () => {
    return (
        <MovieEpisodeContextProvider>
            <MovieEpisodeTable />
        </MovieEpisodeContextProvider>
    )
}

export default MovieEpisodeManagement
