import { Col, Descriptions, Image, Row } from 'antd'
import React, { useMemo } from 'react'
import { renderGenreTag } from '../../../../utils'
import { IMAGE_TYPE } from '../../../../constants/imageType'

const MovieDescription = ({ movie, genres }) => {
    const posterUrl = useMemo(() => {
        const poster = movie?.images?.find(
            (image) => image?.type === IMAGE_TYPE.POSTER
        )
        return poster?.url
    }, [movie])

    const items = [
        {
            key: 'name',
            label: 'Tên phim',
            children: movie?.title
        },
        {
            key: 'description',
            label: 'Mô tả',
            children: movie?.plot,
            span: 2
        },
        {
            key: 'rated',
            label: 'Đánh giá',
            children: movie?.rated
        },
        {
            key: 'languages',
            label: 'Ngôn ngữ',
            children: movie?.languages?.join(', ')
        },

        {
            key: 'countries',
            label: 'Quốc gia',
            children: movie?.countries?.join(', ')
        },
        {
            key: 'genres',
            label: 'Thể loại',
            children: movie?.genre?.map((genre) =>
                renderGenreTag(genre, genres)
            ),
            span: 2
        }
    ]

    return (
        <Row gutter={[16, 16]}>
            <Col span={4}>
                <Image title="Poster" src={posterUrl} alt={movie?.title} />
            </Col>
            <Col span={20}>
                <Descriptions bordered title="Thông tin" items={items} />
            </Col>
        </Row>
    )
}

export default MovieDescription
