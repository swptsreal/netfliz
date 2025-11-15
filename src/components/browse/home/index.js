import React from 'react'
import { ConfigProvider, Layout } from 'antd'
import BrowseHeader from './header'
import BrowseFooter from './footer'
import BrowseContextProvider from '../../../context/browseContext'
import BrowseControlContextProvider from '../../../context/browseControlContext'
import { browseTheme } from '../../../constants/themes'
import { Outlet } from 'react-router-dom'

const Browse = () => {
    return (
        <BrowseContextProvider>
            <BrowseControlContextProvider>
                <ConfigProvider theme={browseTheme}>
                    {/*<div*/}
                    {/*    className={'browse-bg hero-image'}*/}
                    {/*    style={{*/}
                    {/*        backgroundImage: `url(${heroBG})`*/}
                    {/*    }}*/}
                    {/*/>*/}
                    <Layout>
                        <BrowseHeader />

                        <Outlet />

                        <BrowseFooter />
                    </Layout>
                </ConfigProvider>
            </BrowseControlContextProvider>
        </BrowseContextProvider>
    )
}

export default Browse
