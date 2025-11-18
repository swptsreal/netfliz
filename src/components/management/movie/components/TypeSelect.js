import { Form, Select } from 'antd'
import React from 'react'
import { useMovieContext } from '../../../../context/management/movieContext'

export const TypeSelect = ({ value }) => {
    const { movieType } = useMovieContext()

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
                mode="multiple"
                placeholder="Loại phim"
                value={value}
                options={options}
            />
        </Form.Item>
    )
}
