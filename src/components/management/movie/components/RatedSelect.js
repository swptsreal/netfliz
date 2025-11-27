import { Form, Select } from 'antd'
import React from 'react'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

export const RatedSelect = ({ value }) => {
    const { movieRated } = useMovieManagementContext()

    const options = movieRated?.map((rated) => ({
        value: rated?.value,
        label: rated?.description
    }))

    return (
        <Form.Item
            label="Phân loại"
            name="rated"
            rules={[
                {
                    required: true
                }
            ]}
        >
            <Select
                mode="multiple"
                placeholder="Phân loại"
                value={value}
                options={options}
            />
        </Form.Item>
    )
}
