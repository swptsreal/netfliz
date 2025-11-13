import React from 'react'
import { Layout } from 'antd'
import Carousels from './carousel/Carousels'
import MovieModal from './modal'
import PropTypes from 'prop-types'
import { useBrowseContext } from '../../context/browseContext'
import VideoPlayer from '../player/VideoPlayer'
import { videoJsOptions } from '../player/videoOptions'
import { useBrowseControlContext } from '../../context/browseControlContext'

const BrowseContent = () => {
    const { movieByCategory } = useBrowseContext()
    const { moviePlaying } = useBrowseControlContext()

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

    return (
        <Layout.Content className={'bg-[#141414] h-max'}>
            {movieByCategory?.map(
                (carousel, index) =>
                    carousel?.movies?.length > 5 && (
                        <div
                            key={carousel?.category}
                            style={{
                                marginTop: '3vh'
                            }}
                        >
                            <Carousels
                                title={carousel?.category}
                                data={carousel?.movies}
                            />
                        </div>
                    )
            )}
            <MovieModal />

            {moviePlaying && <VideoPlayer options={options} />}
        </Layout.Content>
    )
}

BrowseContent.propTypes = {
    dataCarousels: PropTypes.array,
    openMovieDetails: PropTypes.object,
    setOpenMovieDetails: PropTypes.func
}

export default BrowseContent
