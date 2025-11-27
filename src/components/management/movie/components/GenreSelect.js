import { Form, Select } from 'antd'
import React from 'react'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

export const GenreSelect = ({ value }) => {
    const { movieGenres } = useMovieManagementContext()

    const options = movieGenres?.map((genre) => ({
        value: genre?.value,
        label: genre?.description
    }))

    return (
        <Form.Item
            label="Thể loại"
            name="genre"
            rules={[
                {
                    required: true
                }
            ]}
        >
            <Select
                mode="multiple"
                placeholder="Thể loại"
                value={value}
                options={options}
            />
        </Form.Item>
    )
}
