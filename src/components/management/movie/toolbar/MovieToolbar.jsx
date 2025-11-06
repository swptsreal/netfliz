import React from 'react'
import { Button, Flex, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'

const MovieToolbar = () => {
    const { setModalMode, changeEditModalState } = useMovieContext()

    const onAddClick = () => {
        setModalMode(FORM_KEYS.CREATE)
        changeEditModalState({})
    }

    const onJsonClick = () => {
        setModalMode(FORM_KEYS.JSON)
        changeEditModalState({})
    }

    return (
        <Flex
            justify={'space-between'}
            align={'center'}
            style={{ marginBottom: '1em' }}
        >
            <Typography.Text>Movie table</Typography.Text>
            <Flex justify={'space-between'} gap={8}>
                <Button icon={<PlusOutlined />} onClick={onAddClick} />
                <Button icon={<PlusOutlined />} onClick={onJsonClick}>
                    JSON
                </Button>
            </Flex>
        </Flex>
    )
}

export default MovieToolbar
