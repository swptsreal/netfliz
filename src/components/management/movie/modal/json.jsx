import { Input, Modal } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useMemo } from 'react'

const { TextArea } = Input

const AddMovieJsonModal = () => {
    const { modalMode, openEditModal, changeEditModalState } = useMovieContext()
    const openModal = useMemo(
        () => [FORM_KEYS.JSON].includes(modalMode) && openEditModal,
        [modalMode, openEditModal]
    )

    const onCancel = () => {
        changeEditModalState({})
    }

    return (
        <Modal title={'Add Movie'} open={openModal} onCancel={onCancel}>
            <TextArea key={'json'} size={'large'} />
        </Modal>
    )
}

export default AddMovieJsonModal
