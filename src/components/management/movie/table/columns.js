import React from 'react'
import { CommonColumns } from '../../components/columns'
import { Image } from 'antd'

export const movieColumns = () => {
    const columns = [
        {
            title: 'Poster',
            dataIndex: 'poster',
            key: 'poster',
            width: '15%',
            render: (text, record) => (
                <Image
                    src={text}
                    alt={record?.title}
                    style={{
                        width: '100%',
                        minHeight: 100,
                        maxHeight: 200
                    }}
                />
            )
        },
        {
            title: 'Title',
            dataIndex: 'title',
            key: 'title',
            width: '10%',
            searchable: true
        },
        {
            title: 'Genre',
            dataIndex: 'genre',
            key: 'genre',
            width: '10%',
            searchable: true
        },
        {
            title: 'Plot',
            dataIndex: 'plot',
            key: 'plot',
            width: '35%'
        },
        {
            title: 'Rated',
            dataIndex: 'rated',
            key: 'rated',
            searchable: true
        },
        {
            title: 'Released',
            dataIndex: 'released',
            key: 'released',
            searchable: true
        },
        {
            title: 'Runtime',
            dataIndex: 'runtime',
            key: 'runtime',
            searchable: true
        },
        {
            title: 'Actions',
            key: 'actions',
            dataIndex: 'actions'
        }
    ]

    return CommonColumns(columns)
}
