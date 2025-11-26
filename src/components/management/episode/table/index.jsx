import { Table } from 'antd'
import React, { useState } from 'react'
import { episodeColumns } from './columns'

const MovieEpisodeTable = () => {
    const [dataSource, setDataSource] = useState([])

    return <Table columns={episodeColumns} dataSource={dataSource} />
}

export default MovieEpisodeTable
