import MovieSearch from './search'
import MovieEpisodeTable from './table'
import MovieDescription from './table/description'
import { useMovieEpisodeContext } from '../../../context/management/movieEpisodeContext'
import { useNavigate } from 'react-router-dom'
import { MOVIE_KEYS } from '../../../constants/movieKeys'
import MovieEpisodeToolbar from './tool/toolbar'
import UpdateEpisodeModal from './modal/update'
import JsonAddModal from '../components/json'
import { FORM_KEYS } from '../../../constants/formKeys'
import { UPDATE_MOVIE_EPISODE } from '../../../api/graphql/movieEpisode'
import { useMutation } from '@apollo/client'
import { useMovieManagementContext } from '../../../context/management/movieManagementContext'
import UploadProgressFloat from '../components/uploader/UploadProgressFloat'

const MovieEpisodeContent = () => {
    const navigate = useNavigate()
    const { movieGenres } = useMovieManagementContext()
    const {
        formMode,
        setFormMode,
        dataEpisodes,
        dataMovie,
        formData,
        movieUploading,
        setMovieUploading
    } = useMovieEpisodeContext()

    const [updateEpisode] = useMutation(UPDATE_MOVIE_EPISODE)

    const onSearchChange = (movie) => {
        navigate(`?movieId=${movie?.id}`)
    }

    const handleCancelJson = () => {
        setFormMode(FORM_KEYS.NONE)
    }

    const handleFinishJson = (values) => {
        setFormMode(FORM_KEYS.NONE)
        console.log('values', values)

        const assets = values?.assets?.map((asset) => {
            return {
                url: asset.url,
                assetType: asset.asset_type,
                drm: JSON.stringify(asset.drm),
                renditions: JSON.stringify(asset.renditions)
            }
        })

        const episode = {
            name: values.name,
            description: values.description,
            episodeNumber: values.episode_number,
            episodeOrder: values.episode_order,
            runtime: values.runtime,
            metadata: JSON.stringify(values.metadata),
            assets
        }

        updateEpisode({
            variables: {
                movieId: dataMovie?.id,
                movieEpisode: episode
            }
        }).then((res) => {
            console.log(res)
        })
    }

    const onCompleted = () => {}

    const onError = () => {}

    const onClose = () => {
        setMovieUploading(false)
    }

    return (
        <>
            <MovieSearch
                onChange={onSearchChange}
                movieType={MOVIE_KEYS.TYPE.SERIES}
            />
            <MovieDescription movie={dataMovie} genres={movieGenres} />
            <MovieEpisodeToolbar />
            <MovieEpisodeTable episodes={dataEpisodes} />
            <UpdateEpisodeModal />
            <JsonAddModal
                formMode={formMode}
                onCancel={handleCancelJson}
                onFinish={handleFinishJson}
                jsonArray={false}
            />
            <UploadProgressFloat
                uploading={movieUploading}
                objectId={formData?.id}
                onComplete={onCompleted}
                onError={onError}
                onClose={onClose}
            />
        </>
    )
}

export default MovieEpisodeContent
