import React, { useEffect, useMemo } from 'react'
import { Button, Divider, Modal } from 'antd'
import MovieInfo from './info'
import Episodes from './episodes'
import About from './about'
import { CaretRightFilled } from '@ant-design/icons'
import ButtonIcon from '../../../../custom/button/ButtonIcon'
import Suggest from './suggest'
import { useBrowseControlContext } from '../../../../context/browseControlContext'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'
import { ASSET_TYPE } from '../../../../constants/assetType'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useLazyQuery } from '@apollo/client'
import { GET_MOVIE_BY_ID } from '../../../../api/graphql/movie'
import playerActions from '../../../../redux/actions/player/Action'

const MovieModal = () => {
    const {
        currentMovie,
        setCurrentMovie,
        trailerMuted,
        setTrailerMuted,
        setMoviePlaying
    } = useBrowseControlContext()

    const [getMovieDetail] = useLazyQuery(GET_MOVIE_BY_ID)
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch()
    const [searchParams] = useSearchParams()

    const movieId = useMemo(() => {
        const match = location.pathname.match(/^\/(?:browse\/)?movie\/(\d+)$/)
        return match ? match[1] : null
    }, [location.pathname])

    useEffect(() => {
        if (movieId) {
            getMovieDetail({ variables: { id: movieId } }).then(({ data }) => {
                setCurrentMovie(data?.getMovieById)
            })
        }
    }, [movieId])

    const onClose = () => {
        navigate(-1)
    }

    const onPlay = () => {
        navigate(-1)

        if (currentMovie?.type === MOVIE_KEYS.TYPE.MOVIE) {
            // Navigate to current URL with ?play=true
            searchParams.set('play', 'true')
            navigate(`?${searchParams.toString()}`)

            const url = currentMovie?.assets?.find(
                (asset) => (asset.type = ASSET_TYPE.VIDEO_ENCODE)
            )?.url

            dispatch(playerActions.setCurrentMedia({ ...currentMovie, url }))
        }
    }

    return (
        <Modal
            open={!!movieId}
            centered={true}
            width={850}
            style={{
                top: '2rem'
            }}
            zIndex={1100}
            footer={null}
            closeIcon={
                <div className={'absolute top-6 right-6'}>
                    <ButtonIcon
                        icon={'close'}
                        onClick={onClose}
                        style={{
                            width: '2rem',
                            height: '2rem'
                        }}
                        iconStyle={{
                            fontSize: '1rem'
                        }}
                    />
                </div>
            }
        >
            <div className={'flex flex-col'}>
                <div className={'flex gap-4 relative'}>
                    <div className={'w-full h-[32rem] rounded-lg bg-[#333]'}>
                        {/*<YoutubeTrailer videoId={currentMovie?.trailer} />*/}
                    </div>
                    <div className={'movie-actions'}>
                        <div className={'flex gap-4'}>
                            <Button
                                size={'large'}
                                className={'btn-browse-light rounded'}
                                onClick={onPlay}
                            >
                                <div
                                    className={
                                        'flex items-center justify-center gap-2'
                                    }
                                >
                                    <CaretRightFilled
                                        style={{
                                            fontSize: '2rem'
                                        }}
                                    />
                                    <p className={'text-xl font-semibold'}>
                                        {currentMovie?.type ===
                                        MOVIE_KEYS.TYPE.MOVIE
                                            ? 'Phát'
                                            : 'Xem tiếp'}
                                    </p>
                                </div>
                            </Button>
                            <ButtonIcon
                                icon={'plus'}
                                tooltip={'Add to My List'}
                            />
                            <ButtonIcon icon={'like'} tooltip={'I Like It'} />
                        </div>
                        <div>
                            {trailerMuted ? (
                                <ButtonIcon
                                    icon={'mute'}
                                    tooltip={'Mute'}
                                    onClick={() => setTrailerMuted(false)}
                                />
                            ) : (
                                <ButtonIcon
                                    icon={'sound'}
                                    tooltip={'Audio and Subtitles'}
                                    onClick={() => setTrailerMuted(true)}
                                />
                            )}
                        </div>
                    </div>
                </div>
                <div className={'px-12'}>
                    <MovieInfo movie={currentMovie} />

                    {currentMovie?.type === MOVIE_KEYS.TYPE.SERIES && (
                        <Episodes
                            movie={currentMovie}
                            setMoviePlaying={setMoviePlaying}
                        />
                    )}

                    <Suggest />
                    <Divider className={'bg-[#d2d2d2]'} />
                    <About movie={currentMovie} />
                </div>
            </div>
        </Modal>
    )
}

export default MovieModal
