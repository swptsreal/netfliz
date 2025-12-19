import { Card, Flex } from 'antd'
import defaultCard from '../../../../assets/img/witcher.jpg'
import React from 'react'
import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import ButtonIcon from '../../../../custom/button/ButtonIcon'
import { useBrowseContext } from '../../../../context/browseContext'
import { IMAGE_TYPE } from '../../../../constants/imageType'

const CarouselPopover = ({ movie }) => {
    const navigate = useNavigate()
    const { movieGenres } = useBrowseContext()

    const getGenreTitle = (name) => {
        const genre = movieGenres?.find(
            (genre) => genre?.value?.toLowerCase() === name
        )

        return genre?.description
    }

    const getPoster = (item) => {
        return item?.images?.find((image) => image.type === IMAGE_TYPE.POSTER)
            ?.url
    }

    const handleShowMore = () => {
        navigate(`movie/${movie.id}`)
    }

    const handlePlayMovie = () => {
        navigate(`movie/${movie.id}?play=true`)
    }

    return (
        <div className={'movie-details'}>
            <Card bordered={false} className={'w-full h-full carousel-card'}>
                <Flex vertical className={'h-full w-full'}>
                    <img
                        src={getPoster(movie) || defaultCard}
                        alt={movie?.title}
                        className={'h-[60%]'}
                        style={{
                            objectFit: 'cover',
                            borderTopLeftRadius: '6px',
                            borderTopRightRadius: '6px'
                        }}
                    />
                    <div
                        className={'p-4 text-white flex-1'}
                        style={{
                            borderBottomLeftRadius: '6px',
                            borderBottomRightRadius: '6px'
                        }}
                    >
                        <div className="mb-2">
                            <div className={'text-xl mb-2'}>{movie?.title}</div>
                            <div
                                className={'mb-2'}
                                style={{
                                    display: 'flex',
                                    fontSize: '1rem'
                                }}
                            >
                                <p>
                                    {movie?.genre
                                        ?.map((genre) => getGenreTitle(genre))
                                        .join(' • ')}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <p>{movie?.rated}</p>
                                <p>{movie?.year}</p>
                                <p>{movie?.runtime} min</p>
                            </div>
                        </div>
                        <Flex justify={'space-between'} key={movie?.id}>
                            <Flex gap={16} align={'center'}>
                                <ButtonIcon
                                    icon={'play'}
                                    onClick={handlePlayMovie}
                                />
                                <ButtonIcon
                                    icon={'plus'}
                                    tooltip={'Add to My List'}
                                    onClick={() => {}}
                                />
                                <ButtonIcon
                                    icon={'like'}
                                    tooltip={'I like this'}
                                    onClick={() => {}}
                                />
                            </Flex>
                            <div className={'text-white px-4'}>
                                <ButtonIcon
                                    icon={'down'}
                                    tooltip={'More Info'}
                                    onClick={handleShowMore}
                                />
                            </div>
                        </Flex>
                    </div>
                </Flex>
            </Card>
        </div>
    )
}

CarouselPopover.propTypes = {
    movie: PropTypes.object,
    setOpenModal: PropTypes.func
}

CarouselPopover.defaultProps = {
    movie: {
        id: 0,
        content: '',
        name: ''
    }
}

export default CarouselPopover
