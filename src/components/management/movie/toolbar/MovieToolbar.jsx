import React from 'react'
import { Button, Flex, Typography } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'

const MovieToolbar = () => {
    const { setModalMode, changeEditModalState, refetchMovies } =
        useMovieContext()

    const onAddClick = () => {
        setModalMode(FORM_KEYS.CREATE)
        changeEditModalState({})
    }

    const onJsonClick = () => {
        setModalMode(FORM_KEYS.JSON)
        changeEditModalState({})
    }

    const onReload = () => {
        refetchMovies()
    }

    return (
        <Flex
            justify={'space-between'}
            align={'center'}
            style={{ marginBottom: '1em' }}
        >
            <Typography.Text>Movie table</Typography.Text>
            <Flex justify={'space-between'} gap={8}>
                <Button icon={<ReloadOutlined />} onClick={onReload} />
                <Button icon={<PlusOutlined />} onClick={onAddClick} />
                <Button onClick={onJsonClick}>JSON</Button>
            </Flex>
        </Flex>
    )
}

export default MovieToolbar
