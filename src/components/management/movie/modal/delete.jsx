import React from 'react'
import { message, Modal } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { DELETE_MOVIE } from '../../../../api/graphql/movie'
import { useMutation } from '@apollo/client'

const DeleteMovieModal = () => {
    const {
        modalMode,
        openEditModal,
        changeEditModalState,
        currentMovie,
        refetchMovies
    } = useMovieContext()

    const [deleteMovie] = useMutation(DELETE_MOVIE, {
        onCompleted: () => {
            message.success('Movie deleted successfully')
            refetchMovies()
        },
        onError: (error) => {
            message.error(error.message)
        }
    })

    const onDelete = () => {
        deleteMovie({ variables: { movieId: currentMovie?.id } }).then((r) =>
            console.log(r)
        )
        changeEditModalState({})
        refetchMovies()
    }

    return (
        <Modal
            title={`Delete Movie: ${currentMovie?.title}`}
            open={modalMode === FORM_KEYS.DELETE && openEditModal}
            onOk={onDelete}
            onCancel={() => changeEditModalState({})}
        >
            <p>Are you sure you want to delete this movie?</p>
        </Modal>
    )
}

export default DeleteMovieModal
