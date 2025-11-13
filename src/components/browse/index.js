import React, { useState } from 'react'
import { ConfigProvider, Layout } from 'antd'
import BrowseHeader from './header'
import BrowseHero from './hero'
import BrowseContent from './content'
import BrowseFooter from './footer'
import { carousels } from '../../resource/browse/carousel'
import heroBG from '../../assets/img/hero.jpg'
import BrowseContextProvider from '../../context/browseContext'
import BrowseControlContextProvider from '../../context/browseControlContext'
import { browseTheme } from '../../constants/themes'

const Browse = () => {
    const [openMovieDetails, setOpenMovieDetails] = useState(null)

    return (
        <BrowseContextProvider>
            <BrowseControlContextProvider>
                <ConfigProvider theme={browseTheme}>
                    <div
                        className={'browse-bg hero-image'}
                        style={{
                            backgroundImage: `url(${heroBG})`
                        }}
                    ></div>
                    <Layout>
                        <BrowseHeader />
                        <BrowseHero
                            dataCarousel={carousels}
                            openMovieDetails={openMovieDetails}
                            setOpenMovieDetails={setOpenMovieDetails}
                        />
                        <BrowseContent dataCarousels={carousels} />
                        <BrowseFooter />
                    </Layout>
                </ConfigProvider>
            </BrowseControlContextProvider>
        </BrowseContextProvider>
    )
}

export default Browse
