import { Table } from 'antd'
import React, { useEffect, useState } from 'react'
import { episodeColumns } from './columns'
import { movieEpisodeMapper } from './mapper'
import { useMovieEpisodeContext } from '../../../../context/management/movieEpisodeContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'

const MovieEpisodeTable = ({ episodes }) => {
    const { setFormMode, setFormData } = useMovieEpisodeContext()
    const [dataSource, setDataSource] = useState([])

    const onEdit = (episode) => {
        setFormMode(FORM_KEYS.UPDATE)

        const video =
            episode?.assets?.find(
                (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.VIDEO
            ) || {}
        const trailer =
            episode?.assets?.find(
                (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.TRAILER
            ) || {}
        const subtitles =
            episode?.assets?.find(
                (asset) => asset.assetType === MOVIE_KEYS.ASSET_TYPE.SUBTITLE
            ) || {}

        const formData = {
            ...episode,
            video: video,
            vUrl: video.url,
            vDrm: JSON.parse(video.drm || '{}'),
            vRendition: JSON.parse(video.renditions || '{}'),
            trailer: trailer,
            tUrl: trailer.url,
            tDrm: JSON.parse(trailer.drm || '{}'),
            tRendition: JSON.parse(trailer.renditions || '{}'),
            subtitles: subtitles,
            sUrl: subtitles.url,
            sDrm: JSON.parse(subtitles.drm || '{}'),
            sRendition: JSON.parse(subtitles.renditions || '{}')
        }
        setFormData(formData)
    }

    useEffect(() => {
        if (episodes) {
            setDataSource(movieEpisodeMapper(episodes?.items, onEdit))
        }
    }, [episodes])

    return <Table columns={episodeColumns} dataSource={dataSource} />
}

export default MovieEpisodeTable
