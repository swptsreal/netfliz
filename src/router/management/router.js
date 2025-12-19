import React from 'react'

import { Route, Routes } from 'react-router-dom'
import Management from '../../components/management'
import MovieManagement from '../../components/management/movie'
import UserManagement from '../../components/management/user'
import NotFound from '../../common/NotFound'
import MovieEpisodeManagement from '../../components/management/episode'

const ManagementRouter = () => {
    return (
        <Routes>
            <Route path="/" element={<Management />}>
                <Route path="/movie/table" element={<MovieManagement />} />
                <Route
                    path="/episode/table"
                    element={<MovieEpisodeManagement />}
                />
                <Route path="/user/table" element={<UserManagement />} />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    )
}

export default ManagementRouter
