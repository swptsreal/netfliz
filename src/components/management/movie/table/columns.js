import React from 'react'
import { CommonColumns } from '../../components/columns'
import { Image, Tag } from 'antd'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'

export const movieColumns = () => {
    const renderMovieType = (type) => {
        switch (type) {
            case MOVIE_KEYS.TYPE.MOVIE:
                return <Tag color="blue">Phim lẻ</Tag>
            case MOVIE_KEYS.TYPE.SERIES:
                return <Tag color="green">Phim bộ</Tag>
            case MOVIE_KEYS.TYPE.TV:
                return <Tag color="orange">Phim TV</Tag>
            default:
                return <Tag color="red">Không xác định</Tag>
        }
    }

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
            title: 'Tiêu đề',
            dataIndex: 'title',
            key: 'title',
            width: '10%',
            searchable: true
        },
        {
            title: 'Thể loại',
            dataIndex: 'genre',
            key: 'genre',
            width: '10%',
            searchable: true
        },
        {
            title: 'Nội dung',
            dataIndex: 'plot',
            key: 'plot',
            width: '30%'
        },
        {
            title: 'Đánh giá',
            dataIndex: 'rated',
            key: 'rated',
            searchable: true
        },
        {
            title: 'Ngày phát hành',
            dataIndex: 'released',
            key: 'released',
            searchable: true
        },
        {
            title: 'Thể loại',
            dataIndex: 'type',
            key: 'type',
            render: (text) => renderMovieType(text)
        },
        {
            title: 'Actions',
            key: 'actions',
            width: '10%',
            dataIndex: 'actions'
        }
    ]

    return CommonColumns(columns)
}
