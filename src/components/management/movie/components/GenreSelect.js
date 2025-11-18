import { Form, Select } from 'antd'
import React from 'react'
import { useMovieContext } from '../../../../context/management/movieContext'

export const GenreSelect = ({ value }) => {
    const { movieGenres } = useMovieContext()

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
