import { Button, Space } from 'antd'
import { BarsOutlined, DeleteTwoTone, EditTwoTone } from '@ant-design/icons'
import { FORM_KEYS } from '../../../../constants/formKeys'
import React from 'react'
import { isArray } from 'lodash'
import { IMAGE_TYPE } from '../../../../constants/imageType'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'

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
