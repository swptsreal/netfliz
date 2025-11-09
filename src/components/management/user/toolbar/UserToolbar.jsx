import React from 'react'
import { Button, Flex, Typography } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useUserContext } from '../../../../context/management/userContext'
import { FORM_KEYS } from '../../../../constants/formKeys'

const UserToolbar = () => {
    const { setCurrentUser, setModalMode } = useUserContext()

    const onAddClick = () => {
        setCurrentUser({})
        setModalMode(FORM_KEYS.CREATE)
    }

    const onJsonClick = () => {}

    return (
        <Flex justify={'space-between'}>
            <Typography.Text>User table</Typography.Text>
            <Flex justify={'space-between'} gap={8}>
                <Button icon={<PlusOutlined />} onClick={onAddClick} />
                <Button onClick={onJsonClick}>JSON</Button>
            </Flex>
        </Flex>
    )
}

export default UserToolbar
