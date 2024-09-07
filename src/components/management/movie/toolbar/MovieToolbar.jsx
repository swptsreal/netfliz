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

    return (
        <Flex
            justify={'space-between'}
            align={'center'}
            style={{ marginBottom: '1em' }}
        >
            <Typography.Text>Movie table</Typography.Text>
            <Button icon={<PlusOutlined />} onClick={onAddClick} />
        </Flex>
    )
}

export default MovieToolbar
