import { Form, Select } from 'antd'
import React from 'react'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

export const LanguageSelect = ({ value }) => {
    const { movieLanguages } = useMovieManagementContext()

    const options = movieLanguages?.map((language) => ({
        value: language?.value,
        label: language?.description
    }))

    return (
        <Form.Item
            label="Ngôn ngữ"
            name="languages"
            rules={[
                {
                    required: true
                }
            ]}
        >
            <Select
                mode="multiple"
                placeholder="Ngôn ngữ"
                value={value}
                options={options}
            />
        </Form.Item>
    )
}
