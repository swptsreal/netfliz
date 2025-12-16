import React, { useState } from 'react'
import { Layout } from 'antd'
import Carousels from './carousel/Carousels'
import MovieModal from './modal'
import PropTypes from 'prop-types'
import { useBrowseContext } from '../../../context/browseContext'
import { videoJsOptions } from '../../player/v1/videoOptions'
import { useBrowseControlContext } from '../../../context/browseControlContext'
import { carousels } from '../../../resource/browse/carousel'
import BrowseHero from './hero'
import MoviePlayer from '../../player/v1/MoviePlayer'

const BrowseContent = () => {
    const { movieByGenres, movieGenres } = useBrowseContext()
    const { moviePlaying } = useBrowseControlContext()
    const [openMovieDetails, setOpenMovieDetails] = useState(null)

    const testSrc =
        'https://netfliz.s3.ap-southeast-1.amazonaws.com/movies/spider-man-no-way-home/202502121741_no-way-home.mp4'
    const testPoster =
        'https://netfliz.s3.ap-southeast-1.amazonaws.com/movies/spider-man-no-way-home/spider-man-no-way-home.jpg'

    const options = {
        ...videoJsOptions,
        sources: [
            {
                src: testSrc,
                type: 'video/mp4'
            }
        ],
        poster: testPoster
    }

    const getGenreTitle = (name) => {
        const genre = movieGenres?.find(
            (genre) => genre?.value?.toLowerCase() === name
        )

        return genre?.description
    }

    return (
        <>
            <BrowseHero
                dataCarousel={carousels}
                openMovieDetails={openMovieDetails}
                setOpenMovieDetails={setOpenMovieDetails}
            />
            <Layout.Content className={'bg-[#141414] h-max'}>
                {movieByGenres?.map(
                    (carousel, index) =>
                        carousel?.movies?.length > 5 && (
                            <div
                                key={carousel?.genre}
                                style={{
                                    marginTop: '3vh'
                                }}
                            >
                                <Carousels
                                    title={getGenreTitle(carousel?.genre)}
                                    data={carousel?.movies}
                                />
                            </div>
                        )
                )}
                <MovieModal />

                {moviePlaying && <MoviePlayer options={options} />}
            </Layout.Content>
        </>
    )
}

BrowseContent.propTypes = {
    dataCarousels: PropTypes.array,
    openMovieDetails: PropTypes.object,
    setOpenMovieDetails: PropTypes.func
}

export default BrowseContent
