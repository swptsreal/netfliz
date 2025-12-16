import React, { useEffect, useState } from 'react'
import { Table } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { movieMapper } from './mapper'
import { movieColumns } from './columns'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

const MovieTable = () => {
    const { movieGenres } = useMovieManagementContext()
    const { movies, loadingMovie, changeEditModalState, setModalMode } =
        useMovieContext()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [dataSource, setDataSource] = useState([])

    useEffect(() => {
        if (movies) {
            setDataSource(
                movieMapper(
                    movies?.items,
                    movieGenres,
                    changeEditModalState,
                    setModalMode
                )
            )
        }
    }, [movies])

    const handleTableChange = (pagination, filters, sorter) => {
        if (filters?.title || filters?.title === '') {
            searchParams.set('title', filters?.title)
        }

        searchParams.delete('page')
        searchParams.delete('pageSize')

        searchParams.append('page', pagination.current)
        searchParams.append('pageSize', pagination.pageSize)

        navigate(`?${searchParams.toString()}`, { replace: true })
    }

    return (
        <Table
            columns={movieColumns()}
            dataSource={dataSource}
            total={movies?.total}
            pagination={{
                current: searchParams.get('page') || 1,
                pageSize: searchParams.get('pageSize') || 20,
                total: movies?.total,
                showSizeChanger: false,
                showQuickJumper: true,
                showTotal: (total, range) =>
                    `${range[0]}-${range[1]} of ${total} items`
            }}
            onChange={handleTableChange}
            loading={loadingMovie}
            scroll={{
                y: 'calc(100vh - 240px)'
            }}
        />
    )
}

export default MovieTable
