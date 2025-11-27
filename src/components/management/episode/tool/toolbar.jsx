import React from 'react'
import { Button, Flex } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useMovieEpisodeContext } from '../../../../context/management/movieEpisodeContext'
import { FORM_KEYS } from '../../../../constants/formKeys'

const MovieEpisodeToolbar = () => {
    const { setFormMode, setFormData } = useMovieEpisodeContext()

    const handleAddEpisode = () => {
        setFormMode(FORM_KEYS.CREATE)
        setFormData({})
    }

    const handleAddJson = () => {
        setFormMode(FORM_KEYS.JSON)
    }

    return (
        <div className="my-2">
            <Flex justify={'flex-end'} gap={8}>
                <Button
                    icon={<PlusOutlined />}
                    type="primary"
                    onClick={handleAddEpisode}
                >
                    Thêm tập
                </Button>
                <Button onClick={handleAddJson}>JSON</Button>
            </Flex>
        </div>
    )
}

export default MovieEpisodeToolbar
