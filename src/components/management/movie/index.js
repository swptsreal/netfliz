import React from 'react'
import MovieProvider from '../../../context/management/movieContext'
import MovieTable from './table'
import UpdateMovieModal from './modal/update'
import MovieToolbar from './toolbar/MovieToolbar'
import DeleteMovieModal from './modal/delete'

const MovieManagement = () => {
    return (
        <MovieProvider>
            <MovieToolbar />
            <MovieTable />
            <UpdateMovieModal />
            <DeleteMovieModal />
        </MovieProvider>
    )
}

export default MovieManagement
