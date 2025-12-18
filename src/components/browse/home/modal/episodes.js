import React, { useEffect, useState } from 'react'
import ButtonIcon from '../../../../custom/button/ButtonIcon'
import { useQuery } from '@apollo/client'
import { GET_MOVIE_EPISODES } from '../../../../api/graphql/movieEpisode'
import { IMAGE_TYPE } from '../../../../constants/imageType'
import { Spin } from 'antd'
import { ASSET_TYPE } from '../../../../constants/assetType'
import playerActions from '../../../../redux/actions/player/Action'
import { useDispatch } from 'react-redux'

const Episodes = ({ movie, setMoviePlaying }) => {
    const dispatch = useDispatch()
    const [currentEpisode, setCurrentEpisode] = useState(null)
    const [dataSource, setDataSource] = useState([])

    const { data, loading } = useQuery(GET_MOVIE_EPISODES, {
        variables: {
            movieId: movie?.id,
            page: 0,
            pageSize: 20
        },
        skip: !movie?.id
    })

    useEffect(() => {
        if (data) {
            setDataSource(data?.getMovieEpisodes?.items)
        }
    }, [data])

    const getEpisodePoster = (episode) => {
        return episode?.posters?.find(
            (poster) => poster.type === IMAGE_TYPE.POSTER
        )?.url
    }

    const onMouseOver = (episode) => {
        setCurrentEpisode(episode)
    }

    const onMouseLeave = () => {
        setCurrentEpisode(null)
    }

    const startPlayingEpisode = (episode) => {
        const asset = episode?.assets?.find(
            (asset) => asset.assetType === ASSET_TYPE.VIDEO_ENCODE
        )

        dispatch(
            playerActions.setCurrentMedia({
                name: movie?.title,
                episodeId: episode?.id,
                episodeName: episode?.name,
                episodeNumber: episode?.episodeNumber,
                episodeDescription: episode?.description,
                url: asset?.url
            })
        )
    }

    return (
        <div>
            <h1 className={'text-white text-2xl mt-8'}>Episodes</h1>
            <Spin spinning={loading} className="min-h-[300px]">
                <div className={'flex gap-4 mt-4'}>
                    <div className={'episode-container'}>
                        {dataSource?.map((episode, index) => (
                            <div key={index} className={'flex gap-4'}>
                                <div
                                    className={'relative'}
                                    onMouseOver={() => onMouseOver(episode)}
                                    onMouseLeave={() => onMouseLeave()}
                                >
                                    <img
                                        src={getEpisodePoster(episode)}
                                        alt={'movie'}
                                        className={
                                            'max-w-[10rem] h-[6rem] rounded-lg'
                                        }
                                    />
                                    {episode?.id === currentEpisode?.id && (
                                        <div
                                            className={
                                                'absolute top-[26%] left-[30%]'
                                            }
                                        >
                                            <ButtonIcon
                                                icon={'play'}
                                                onClick={() =>
                                                    startPlayingEpisode(episode)
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h1 className={'text-white'}>
                                        {episode.name}
                                    </h1>
                                    <p className={'text-white'}>
                                        {episode.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Spin>
        </div>
    )
}

export default Episodes
