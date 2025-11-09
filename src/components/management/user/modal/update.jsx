import React, { useEffect, useMemo } from 'react'
import { useUserContext } from '../../../../context/management/userContext'
import {
    Button,
    Flex,
    Form,
    Input,
    message,
    Modal,
    Select,
    Typography
} from 'antd'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useMutation } from '@apollo/client'
import { CREATE_USER, UPDATE_USER_BY_ID } from '../../../../api/graphql/user'
import { debounce, isEmpty } from 'lodash'

const UpdateUserModal = () => {
    const { currentUser, modalMode, setCurrentUser, setModalMode } =
        useUserContext()
    const [form] = Form.useForm()
    const [createUser, { loading: createLoading }] = useMutation(CREATE_USER)
    const [updateUser, { loading: updateLoading }] =
        useMutation(UPDATE_USER_BY_ID)

    const openModal = useMemo(() => {
        return (
            !!currentUser &&
            [FORM_KEYS.CREATE, FORM_KEYS.UPDATE].includes(modalMode)
        )
    }, [currentUser, modalMode])

    useEffect(() => {
        if (currentUser) {
            form.setFieldsValue(currentUser)
        }
    }, [currentUser])

    const handleCreate = debounce((values = {}) => {
        createUser({
            variables: {
                id: currentUser?.id,
                user: values
            }
        })
            .then((r) => {
                setCurrentUser(null)
                setModalMode(FORM_KEYS.NONE)
                message.success('Operation successfully')
            })
            .catch((err) => {
                console.log(err)
            })
    }, 300)

    const handleUpdate = debounce((values = {}) => {
        updateUser({
            variables: {
                id: currentUser?.id,
                user: values
            }
        })
            .then((r) => {
                setCurrentUser(null)
                setModalMode(FORM_KEYS.NONE)
                message.success('Operation successfully')
            })
            .catch((err) => {
                console.log(err)
            })
    }, 300)

    const onFinish = () => {
        form.validateFields()
            .then((values) => {
                const updateData = {
                    email: values.email,
                    password: values.password,
                    firstName: values.firstName,
                    lastName: values.lastName,
                    phone: values.phone,
                    role: values.role,
                    status: values.status
                }

                if (modalMode === FORM_KEYS.UPDATE) {
                    handleUpdate(updateData)
                } else {
                    handleCreate(updateData)
                }
            })
            .catch((err) => console.log(err))
    }

    const onCancel = () => {
        form.resetFields()
        setCurrentUser(null)
        setModalMode(FORM_KEYS.CREATE)
    }

    const passwordValidator = (rule, value, callback) => {
        if (isEmpty(value)) {
            callback()
        }

        const regex =
            /^(?=.*\d)(?=.*[@$!%*?&#^()\-_=+.,])[A-Za-z\d@$!%*?&#^()\-_=+.,]{6,}$/

        if (!regex.test(value)) {
            callback('Password is invalid!')
        } else {
            callback()
        }
    }

    const roleOptions = [
        { value: 'ADMIN', label: 'Admin' },
        { value: 'USER', label: 'User' },
        { value: 'MANAGER', label: 'Manager' }
    ]

    const statusOptions = [
        { value: 'ACTIVE', label: 'Active' },
        { value: 'INACTIVE', label: 'Inactive' },
        { value: 'BANNED', label: 'Banned' },
        { value: 'DELETED', label: 'Deleted' }
    ]

    const title = () => {
        return (
            <Typography.Text>
                {modalMode === FORM_KEYS.UPDATE ? 'Update' : 'Create'}
            </Typography.Text>
        )
    }

    const footer = () => {
        return (
            <Flex justify={'flex-end'} gap={8}>
                <Button onClick={onCancel}>Cancel</Button>
                <Button
                    type="primary"
                    onClick={onFinish}
                    loading={updateLoading || createLoading}
                >
                    Save
                </Button>
            </Flex>
        )
    }

    const passwordHelpText = () => {
        return (
            <Typography.Text className={'text-white'}>
                Password must be at least 6 characters long and contain at least
                one letter, one number, and one special character.
            </Typography.Text>
        )
    }

    return (
        <Modal
            title={title()}
            open={openModal}
            onCancel={onCancel}
            footer={footer}
        >
            <Form form={form} layout="vertical" onFinish={onFinish}>
                <Form.Item name="id" label="ID">
                    <Input disabled={true} />
                </Form.Item>
                <Form.Item
                    name="firstName"
                    label="First Name"
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="lastName"
                    label="Last Name"
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="password"
                    label="Password (Leave blank to keep the same password)"
                    rules={[{ validator: passwordValidator }]}
                    tooltip={<>{passwordHelpText()}</>}
                >
                    <Input.Password />
                </Form.Item>
                <Form.Item
                    name="phone"
                    label="Phone"
                    rules={[{ required: true }]}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    name="role"
                    label="Role"
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Role" options={roleOptions} />
                </Form.Item>
                <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true }]}
                >
                    <Select placeholder="Role" options={statusOptions} />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default UpdateUserModal
