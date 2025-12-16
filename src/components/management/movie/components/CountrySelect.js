import { Form, Select } from 'antd'
import React from 'react'
import { useMovieManagementContext } from '../../../../context/management/movieManagementContext'

export const CountrySelect = ({ value }) => {
    const { movieCountries } = useMovieManagementContext()

    const options = movieCountries?.map((language) => ({
        value: language?.value,
        label: language?.description
    }))

    return (
        <Form.Item
            label="Quốc gia"
            name="countries"
            rules={[
                {
                    required: true
                }
            ]}
        >
            <Select
                mode="multiple"
                placeholder="Quốc gia"
                value={value}
                options={options}
            />
        </Form.Item>
    )
}
