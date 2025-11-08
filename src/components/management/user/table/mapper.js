import { Button, Space } from 'antd'
import { DeleteTwoTone, EditTwoTone } from '@ant-design/icons'
import React from 'react'
import { FORM_KEYS } from '../../../../constants/formKeys'

export const userMapper = (users = [], setModalMode, setCurrentUser) => {
    return users?.map((user) => {
        return {
            ...user,
            key: user.id,
            actions: (
                <Space size="middle">
                    <Button
                        icon={<EditTwoTone />}
                        onClick={() => {
                            setModalMode(FORM_KEYS.UPDATE)
                            setCurrentUser(user)
                        }}
                    />
                    <Button
                        icon={<DeleteTwoTone twoToneColor={'#ff0000'} />}
                        onClick={() => {
                            // setModalMode(FORM_KEYS.DELETE)
                            // changeEditModalState(item)
                        }}
                    />
                </Space>
            )
        }
    })
}
