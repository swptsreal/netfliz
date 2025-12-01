import { Button, Flex } from 'antd'
import { EditOutlined } from '@ant-design/icons'

export const movieEpisodeMapper = (episodes, onEdit) => {
    return episodes?.map((episode) => {
        return {
            ...episode,
            key: episode?.id,
            actions: (
                <Flex>
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => onEdit(episode)}
                    />
                </Flex>
            )
        }
    })
}
