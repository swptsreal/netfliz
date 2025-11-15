import { Route, Routes } from 'react-router-dom'
import React from 'react'
import BrowseContent from '../../components/browse/home/content'
import BrowseSearch from '../../components/browse/search'

const BrowseRouter = (props) => {
    return (
        <Routes>
            <Route index element={<BrowseContent />} />
            <Route path="search" element={<BrowseSearch />} />
        </Routes>
    )
}

BrowseRouter.propTypes = {}

export default BrowseRouter
