import React from 'react'
import MovieProvider from '../../../context/management/movieContext'
import MovieTable from './table'
import UpdateMovieModal from './modal/update'
import MovieToolbar from './toolbar/MovieToolbar'
import DeleteMovieModal from './modal/delete'
import AddMovieJsonModal from './modal/json'
import MovieManagementContextProvider from '../../../context/management/movieManagementContext'

const MovieManagement = () => {
    return (
        <MovieManagementContextProvider>
            <MovieProvider>
                <MovieToolbar />
                <MovieTable />
                <UpdateMovieModal />
                <DeleteMovieModal />
                <AddMovieJsonModal />
            </MovieProvider>
        </MovieManagementContextProvider>
    )
}

export default MovieManagement
