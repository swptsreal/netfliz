import { Button, Space } from 'antd'
import { DeleteTwoTone, EditTwoTone } from '@ant-design/icons'
import { FORM_KEYS } from '../../../../constants/formKeys'
import React from 'react'

export const movieMapper = (data, changeEditModalState, setModalMode) => {
    if (!data) return []

    return data?.map((item) => {
        return {
            ...item,
            genre: item.genre.join(', '),
            actions: (
                <Space size="middle">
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
                </Space>
            )
        }
    })
}
