import React, { useEffect, useState } from 'react'
import { Table } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { movieMapper } from './mapper'
import { movieColumns } from './columns'

const MovieTable = () => {
    const {
        movies,
        loadingMovie,
        changeEditModalState,
        setModalMode,
        refetchMovies
    } = useMovieContext()
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [tableParams, setTableParams] = useState({
        pagination: {
            current: 1,
            pageSize: 10,
            total: 0
        }
    })

    const fetchData = () => {
        setLoading(true)
        const delayFr = setTimeout(() => {
            refetchMovies({
                page: tableParams.pagination?.current,
                pageSize: tableParams.pagination.pageSize
            })
            setLoading(false)
        }, 500)

        return () => clearTimeout(delayFr)
    }

    useEffect(() => {
        fetchData()
    }, [tableParams.pagination?.current, tableParams.pagination?.pageSize])

    useEffect(() => {
        if (movies) {
            setTableParams({
                pagination: {
                    current: movies?.page,
                    pageSize: movies?.pageSize,
                    total: movies?.total
                }
            })
            setData(
                movieMapper(movies?.items, changeEditModalState, setModalMode)
            )
        }
    }, [movies])

    const handleTableChange = (pagination, filters, sorter) => {
        setTableParams({
            pagination,
            filters,
            ...sorter
        })
    }

    return (
        <Table
            columns={movieColumns()}
            dataSource={data}
            pagination={tableParams.pagination}
            loading={loadingMovie || loading}
            onChange={handleTableChange}
            scroll={{
                y: 600
            }}
        />
    )
}

export default MovieTable
