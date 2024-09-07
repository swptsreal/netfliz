import React from 'react'
import MovieProvider from '../../../context/management/movieContext'
import MovieTable from './table'
import UpdateMovieModal from './modal'
import MovieToolbar from './toolbar/MovieToolbar'

const MovieManagement = () => {
    return (
        <MovieProvider>
            <MovieToolbar />
            <MovieTable />
            <UpdateMovieModal />
        </MovieProvider>
    )
}

export default MovieManagement
