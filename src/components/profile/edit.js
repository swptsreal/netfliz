import React, { useEffect, useMemo } from 'react'
import { Button, Col, Flex, Form, Input, Modal, Row, Select } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import { useProfileContext } from '../../context/profileContext'
import defaultProfile from '../../assets/img/200.png'
import {
    CREATE_USER_PROFILE,
    UPDATE_USER_PROFILE
} from '../../api/graphql/profile'
import { useMutation } from '@apollo/client'
import { useAppContext } from '../../context/appContext'
import { FORM_KEYS } from '../../constants/formKeys'

const EditProfile = () => {
    const [form] = Form.useForm()
    const {
        currentProfile,
        setCurrentProfile,
        formMode,
        setFormMode,
        refetchProfile
    } = useProfileContext()
    const { changeRequesting } = useAppContext()

    const [createProfile] = useMutation(CREATE_USER_PROFILE)
    const [updateProfile] = useMutation(UPDATE_USER_PROFILE)

    const openModal = useMemo(() => {
        return [FORM_KEYS.CREATE, FORM_KEYS.UPDATE].includes(formMode)
    }, [formMode])

    const handleUpdate = (values) => {
        const updateData = {
            name: values?.name,
            avatar: '',
            status: 'ACTIVE',
            type: values?.type,
            password: '',
            description: values?.description
        }

        if (formMode === FORM_KEYS.CREATE) {
            createProfile({
                variables: {
                    profile: updateData
                }
            }).then((r) => {
                changeRequesting(false)
                setFormMode(FORM_KEYS.NONE)
                refetchProfile()
            })
        } else if (formMode === FORM_KEYS.UPDATE) {
            updateProfile({
                variables: {
                    id: currentProfile?.id,
                    profile: updateData
                }
            }).then((r) => {
                changeRequesting(false)
                setFormMode(FORM_KEYS.NONE)
                refetchProfile()
            })
        }
    }

    const onFinish = () => {
        form.validateFields()
            .then((values) => {
                handleUpdate(values)
            })
            .catch((err) => console.log(err))
    }

    const onCancel = () => {
        setCurrentProfile({})
        setFormMode(FORM_KEYS.NONE)
    }

    useEffect(() => {
        if (currentProfile) {
            form.setFieldsValue(currentProfile)
        }
    }, [currentProfile])

    const typeOptions = [
        { value: 'DEFAULT', label: 'Tất cả mọi người' },
        { value: 'KIDS', label: 'Trẻ em' },
        { value: 'ADULT', label: 'Người lớn' }
    ]

    const title = () => {
        return (
            <p className={'text-2xl ml-4'}>
                {formMode === FORM_KEYS.CREATE
                    ? 'Thêm mới hồ sơ'
                    : 'Chỉnh sửa hồ sơ'}
            </p>
        )
    }

    const footer = () => {
        return (
            <Flex align={'center'}>
                <Button
                    className={
                        'px-12 py-2 mt-8 h-max btn-secondary-light bg-white text-black'
                    }
                    size={'large'}
                    onClick={onFinish}
                >
                    <p className={'text-2xl'}>Lưu</p>
                </Button>
                <Button
                    className={'px-12 py-2 mt-8 h-max btn-secondary-dark ml-4'}
                    size={'large'}
                    onClick={onCancel}
                >
                    <p className={'text-2xl'}>Hủy</p>
                </Button>
            </Flex>
        )
    }

    return (
        <Modal
            title={title()}
            footer={footer}
            onCancel={onCancel}
            open={openModal}
        >
            <Form
                form={form}
                layout={'vertical'}
                className={
                    'w-[30rem] h-[30rem] bg-[#1f1f1f] p-4 flex flex-col justify-between'
                }
                onFinish={onFinish}
            >
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <div className={'relative'}>
                            <img
                                className={'h-full w-full'}
                                src={currentProfile?.image || defaultProfile}
                                alt={currentProfile?.name}
                            />
                            <div
                                className={'edit-profile'}
                                style={{
                                    backgroundColor: 'rgba(0, 0, 0, 0.5)'
                                }}
                            >
                                <div className={'edit-outlined'}>
                                    <EditOutlined />
                                </div>
                            </div>
                        </div>
                    </Col>
                    <Col span={18}>
                        <div className={'flex flex-col text-2xl w-full'}>
                            <Form.Item
                                label={'Tên'}
                                name={'name'}
                                rules={[
                                    {
                                        required: true,
                                        message: 'Name is required'
                                    }
                                ]}
                            >
                                <Input
                                    size={'large'}
                                    className={
                                        'w-full h-10 px-2 text-white input-outlined-dark'
                                    }
                                />
                            </Form.Item>
                            <Form.Item label={'Giới hạn xem'} name={'type'}>
                                <Select size={'large'} options={typeOptions} />
                            </Form.Item>
                            <Form.Item label={'Mô tả'} name={'description'}>
                                <Input.TextArea
                                    size={'large'}
                                    className={
                                        'w-full h-20 px-2 text-white input-outlined-dark'
                                    }
                                />
                            </Form.Item>
                        </div>
                    </Col>
                </Row>
            </Form>
        </Modal>
    )
}

export default EditProfile
