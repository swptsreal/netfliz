import { Table } from 'antd'
import React, { useEffect, useState } from 'react'
import { episodeColumns } from './columns'
import { movieEpisodeMapper } from './mapper'
import { useMovieEpisodeContext } from '../../../../context/management/movieEpisodeContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { mapFormValues } from '../../components/mapper'

const MovieEpisodeTable = ({ episodes }) => {
    const { setFormMode, setFormData } = useMovieEpisodeContext()
    const [dataSource, setDataSource] = useState([])

    const onEdit = (episode) => {
        setFormMode(FORM_KEYS.UPDATE)
        setFormData(mapFormValues(episode))
    }

    useEffect(() => {
        if (episodes) {
            setDataSource(movieEpisodeMapper(episodes?.items, onEdit))
        }
    }, [episodes])

    return <Table columns={episodeColumns} dataSource={dataSource} />
}

export default MovieEpisodeTable
