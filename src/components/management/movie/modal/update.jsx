import React, { useEffect, useMemo, useState } from 'react'
import { Button, Col, DatePicker, Flex, Form, Input, message, Modal, Row, Tooltip } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import dayjs from 'dayjs'
import { CREATE_MOVIE, UPDATE_MOVIE } from '../../../../api/graphql/movie'
import { useMutation } from '@apollo/client'
import { GenreSelect } from '../components/GenreSelect'
import { debounce } from 'lodash'
import { FORM_KEYS } from '../../../../constants/formKeys'
import UploadImages from '../../../common/UploadImages'
import { RatedSelect } from '../components/RatedSelect'
import { LanguageSelect } from '../components/LanguageSelect'
import { TypeSelect } from '../components/TypeSelect'
import { ClearOutlined } from '@ant-design/icons'
import { IMAGE_TYPE } from '../../../../constants/imageType'
import { stripTypename } from '@apollo/client/utilities'

const UpdateMovieModal = () => {
    const {
        modalMode,
        openEditModal,
        changeEditModalState,
        currentMovie,
        refetchMovies
    } = useMovieContext()
    const [form] = Form.useForm()
    const [released, setReleased] = useState(dayjs())
    const openModal = useMemo(
        () =>
            [FORM_KEYS.CREATE, FORM_KEYS.UPDATE].includes(modalMode) &&
            openEditModal,
        [modalMode, openEditModal]
    )

    const [createMovie, { loading: createLoading }] = useMutation(CREATE_MOVIE)
    const [updateMove, { loading: updateLoading, error }] =
        useMutation(UPDATE_MOVIE)

    const delayUpdate = debounce((values) => {
        const movieUpdate = {
            ...values,
            response: true,
            year: Number(dayjs(released).format('YYYY')),
            released: dayjs(released).format('YYYY-MM-DD'),
            nfFileId: Number(values?.nfFileId || currentMovie?.nfFileId),
            metaScore: Number(values?.metaScore),
            imdbVotes: Number(values?.imdbVotes)
        }

        if (modalMode === FORM_KEYS.UPDATE) {
            updateMove({
                variables: {
                    id: currentMovie?.id,
                    movie: movieUpdate
                }
            }).then((r) => {
                changeEditModalState({})
                message.success('Movie updated successfully').then((r) => r)
                refetchMovies()
            })
        } else {
            createMovie({
                variables: {
                    movie: movieUpdate
                }
            }).then((r) => {
                changeEditModalState({})
                message.success('Movie created successfully').then((r) => r)
                refetchMovies()
            })
        }
    }, 500)

    const onFinish = (values) => {
        if (!values) return

        // merge images + gallery
        const images = [...values?.posters, ...values?.gallery]

        // remove poster and gallery
        delete values['posters']
        delete values['gallery']

        delayUpdate({
            ...values,
            images
        })
    }

    const onClear = () => {
        form.resetFields()
    }

    useEffect(() => {
        if (!currentMovie) return
        setReleased(dayjs(currentMovie?.released))

        // map image to form
        const posters =
            currentMovie?.images?.filter(
                (image) => image?.type !== IMAGE_TYPE.GALLERY
            ) || []
        const gallery =
            currentMovie?.images?.filter(
                (image) => image?.type === IMAGE_TYPE.GALLERY
            ) || []

        const formValues = stripTypename({
            ...currentMovie,
            posters,
            gallery
        })

        form.setFieldsValue(formValues)
    }, [currentMovie])

    return (
        <Modal
            title={
                modalMode === FORM_KEYS.CREATE ? 'Add Movie' : 'Update Movie'
            }
            open={openModal}
            onOk={() => changeEditModalState({})}
            onCancel={() => changeEditModalState({})}
            width={1300}
            footer={null}
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={currentMovie}
                onFinish={onFinish}
            >
                <Row gutter={16}>
                    <Col span={6}>
                        <Flex vertical>
                            <UploadImages
                                form={form}
                                title={'Poster'}
                                type={IMAGE_TYPE.POSTER}
                                maxCount={1}
                            />
                        </Flex>
                        <Flex vertical>
                            <UploadImages
                                form={form}
                                title={'Gallery'}
                                type={IMAGE_TYPE.GALLERY}
                                maxCount={5}
                            />
                        </Flex>
                    </Col>
                    <Col span={6}>
                        <Form.Item
                            label="Tiêu đề"
                            name="title"
                            rules={[{ required: true }]}
                        >
                            <Input
                                placeholder="Tiêu đề"
                                value={currentMovie?.title}
                            />
                        </Form.Item>

                        <GenreSelect value={currentMovie?.genre} />

                        <RatedSelect value={currentMovie?.rated} />
                        <Form.Item
                            label="Ngày phát hành"
                            name="released"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                            valuePropName={'date'}
                        >
                            <DatePicker
                                placeholder="Ngày phát hành"
                                value={released}
                                onChange={(date) => setReleased(date)}
                                format={'YYYY-MM-DD'}
                            />
                        </Form.Item>
                        <LanguageSelect value={currentMovie?.languages} />
                        <Form.Item
                            label="Mô tả ngắn"
                            name="plot"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input.TextArea
                                placeholder="Mô tả ngắn"
                                value={currentMovie?.plot}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item
                            label="Thời lượng"
                            name="runtime"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Thời lượng"
                                value={currentMovie?.runtime}
                                suffix={
                                    <Tooltip title="Thời lượng phim (phút)">
                                        <span>phút</span>
                                    </Tooltip>
                                }
                            />
                        </Form.Item>
                        <Form.Item
                            label="Đạo diễn"
                            name="director"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Đạo diễn"
                                value={currentMovie?.director}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Biên kịch"
                            name="writer"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Biên kịch"
                                value={currentMovie?.writer}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Diễn viên"
                            name="actors"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Diễn viên"
                                value={currentMovie?.actors}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Quốc gia"
                            name="country"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Quốc gia"
                                value={currentMovie?.country}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Giải thưởng"
                            name="awards"
                            rules={[
                                {
                                    required: true
                                }
                            ]}
                        >
                            <Input
                                placeholder="Giải thưởng"
                                value={currentMovie?.awards}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Metascore" name="metaScore">
                            <Input
                                placeholder="Metascore"
                                value={currentMovie?.metascore}
                                suffix={
                                    <Tooltip title="Metascore rating">
                                        <span>score</span>
                                    </Tooltip>
                                }
                            />
                        </Form.Item>
                        <Form.Item label="Imdb Rating" name="imdbRating">
                            <Input
                                placeholder="Imdb Rating"
                                value={currentMovie?.imdbRating}
                                suffix={
                                    <Tooltip title="Imdb rating">
                                        <span>rating</span>
                                    </Tooltip>
                                }
                            />
                        </Form.Item>
                        <Form.Item label="Imdb Votes" name="imdbVotes">
                            <Input
                                placeholder="Imdb Votes"
                                value={currentMovie?.imdbVotes}
                                suffix={
                                    <Tooltip title="Imdb votes">
                                        <span>votes</span>
                                    </Tooltip>
                                }
                            />
                        </Form.Item>
                        <TypeSelect value={currentMovie?.type} />
                        <Form.Item
                            label="Trailer"
                            name="trailer"
                            rules={[
                                {
                                    required: true,
                                    message: 'Trailer is required'
                                }
                            ]}
                        >
                            <Input
                                placeholder="Trailer"
                                value={currentMovie?.trailer}
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Flex justify={'space-between'}>
                    <Button
                        type="default"
                        onClick={onClear}
                        icon={<ClearOutlined />}
                    >
                        Xoá
                    </Button>
                    <Button
                        type="primary"
                        htmlType="submit"
                        onClick={() => form.submit()}
                        loading={createLoading || updateLoading}
                    >
                        {modalMode === FORM_KEYS.CREATE ? 'Add' : 'Update'}
                    </Button>
                </Flex>
            </Form>
        </Modal>
    )
}

export default UpdateMovieModal
