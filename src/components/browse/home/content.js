import React, { useState } from 'react'
import { Layout } from 'antd'
import Carousels from './carousel/Carousels'
import MovieModal from './modal'
import PropTypes from 'prop-types'
import { useBrowseContext } from '../../../context/browseContext'
import { carousels } from '../../../resource/browse/carousel'
import BrowseHero from './hero'

const BrowseContent = () => {
    const { movieByGenres, movieGenres } = useBrowseContext()
    const [openMovieDetails, setOpenMovieDetails] = useState(null)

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
