import { Button, Flex } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import { mapAssets, mapPoster } from '../../components/mapper'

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

export const mapEpisodeUpdate = (values, id) => {
    return {
        id: id,
        name: values.name,
        description: values.description,
        episodeNumber: values.episodeNumber,
        episodeOrder: values.episodeOrder,
        runtime: values.runtime,
        metadata: values.metadata,
        assets: mapAssets(values),
        posters: mapPoster(values)
    }
}
