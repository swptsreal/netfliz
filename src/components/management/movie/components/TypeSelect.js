import { Form, Select } from 'antd'
import React from 'react'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

export const TypeSelect = ({ value, onChange }) => {
    const { movieType } = useMovieManagementContext()

    const options = movieType?.map((type) => ({
        value: type?.value,
        label: type?.description
    }))

    return (
        <Form.Item
            label="Loại phim"
            name="type"
            rules={[
                {
                    required: true
                }
            ]}
        >
            <Select
                placeholder="Loại phim"
                value={value}
                options={options}
                onChange={onChange}
            />
        </Form.Item>
    )
}
