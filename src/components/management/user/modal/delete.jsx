import { Button, Flex, message, Modal, Typography } from 'antd'
import { useUserContext } from '../../../../context/management/userContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useMemo } from 'react'
import { useMutation } from '@apollo/client'
import { DELETE_USER_BY_ID } from '../../../../api/graphql/user'

const DeleteUserModal = () => {
    const {
        currentUser,
        setCurrentUser,
        modalMode,
        setModalMode,
        refetchUser
    } = useUserContext()
    const [deleteUser, { loading }] = useMutation(DELETE_USER_BY_ID)
    const openModal = useMemo(() => {
        return !!currentUser && modalMode === FORM_KEYS.DELETE
    }, [currentUser, modalMode])

    const onFinish = () => {
        deleteUser({
            variables: {
                id: currentUser?.id
            }
        })
            .then(() => {
                setCurrentUser(null)
                setModalMode(FORM_KEYS.NONE)
                refetchUser()
                message.success('Operation successfully')
            })
            .catch((err) => {
                console.log(err)
            })
    }

    const onCancel = () => {
        setModalMode(FORM_KEYS.NONE)
        setCurrentUser(null)
    }

    const footer = () => {
        return (
            <Flex justify="end" gap={8}>
                <Button onClick={onCancel}>Cancel</Button>
                <Button type="primary" onClick={onFinish} loading={loading}>
                    Delete
                </Button>
            </Flex>
        )
    }

    return (
        <Modal
            title="Delete user"
            open={openModal}
            onCancel={onCancel}
            footer={footer}
        >
            <Typography.Text>
                Are you sure you want to delete this user?
            </Typography.Text>
        </Modal>
    )
}

export default DeleteUserModal
