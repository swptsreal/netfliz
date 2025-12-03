import { Button, Space } from 'antd'
import { BarsOutlined, DeleteTwoTone, EditTwoTone } from '@ant-design/icons'
import { FORM_KEYS } from '../../../../constants/formKeys'
import React from 'react'
import { isArray } from 'lodash'
import { IMAGE_TYPE } from '../../../../constants/imageType'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'
import dayjs from 'dayjs'
import { mapAssets, mapFormValues } from '../../components/mapper'

const findPoster = (images) => {
    if (!images || !isArray(images)) return ''
    return images?.find((image) => image.type === IMAGE_TYPE.POSTER)?.url
}

export const movieMapper = (data, changeEditModalState, setModalMode) => {
    if (!data) return []

    return data?.map((item) => {
        return {
            ...item,
            key: item?.id,
            poster: findPoster(item?.images),
            genre: item.genre.join(', '),
            actions: (
                <Space size="small">
                    <Button
                        icon={<EditTwoTone />}
                        onClick={() => {
                            setModalMode(FORM_KEYS.UPDATE)
                            changeEditModalState(item)
                        }}
                    />
                    <Button
                        icon={<DeleteTwoTone twoToneColor={'#ff0000'} />}
                        onClick={() => {
                            setModalMode(FORM_KEYS.DELETE)
                            changeEditModalState(item)
                        }}
                    />
                    {item.type === MOVIE_KEYS.TYPE.SERIES && (
                        <Button
                            icon={<BarsOutlined />}
                            onClick={() => {
                                window.location.href = `/management/episode/table?movieId=${item?.id}`
                            }}
                        />
                    )}
                </Space>
            )
        }
    })
}

export const mapMovieUpdate = (values, id, released) => {
    const images = [...values?.posters, ...values?.gallery]

    return {
        id: id,
        title: values?.title,
        plot: values?.plot,
        rated: values?.rated,
        genre: values?.genre,
        country: values?.country,
        languages: values?.languages,
        runtime: values?.runtime,
        type: values?.type,
        director: values?.director,
        writer: values?.writer,
        actors: values?.actors,
        imdbRating: values?.imdbRating,
        awards: values?.awards,
        response: true,
        year: Number(dayjs(released).format('YYYY')),
        released: dayjs(released).format('YYYY-MM-DD'),
        metaScore: Number(values?.metaScore),
        imdbVotes: Number(values?.imdbVotes),
        assets: mapAssets(values),
        images
    }
}

export const mapMovieFormValues = (movie) => {
    const posters =
        movie?.images?.filter((image) => image?.type !== IMAGE_TYPE.GALLERY) ||
        []
    const gallery =
        movie?.images?.filter((image) => image?.type === IMAGE_TYPE.GALLERY) ||
        []

    return mapFormValues({
        ...movie,
        posters,
        gallery
    })
}
