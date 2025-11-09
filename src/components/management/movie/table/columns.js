import React from 'react'
import { CommonColumns } from '../../components/columns'

export const movieColumns = () => {
    const columns = [
        {
            title: 'Poster',
            dataIndex: 'poster',
            key: 'poster',
            width: '10%',
            render: (text, record) => (
                <img
                    src={text}
                    alt={record?.title}
                    style={{
                        width: '150px',
                        height: '100px'
                    }}
                />
            )
        },
        {
            title: 'Name',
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
            width: '40%',
            searchable: true,
            sorter: (a, b) => a.plot.length - b.plot.length,
            sortDirections: ['descend', 'ascend']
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
