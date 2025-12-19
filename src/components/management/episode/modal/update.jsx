import { Col, Form, Input, message, Modal, Row, Tabs } from 'antd'
import { useMovieEpisodeContext } from '../../../../context/management/movieEpisodeContext'
import { useEffect, useMemo, useState } from 'react'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useForm } from 'antd/es/form/Form'
import EpisodeVideoTab from './videoTab'
import EpisodeSubtitleTab from './subtitleTab'
import { isYoutubeUrl } from '../../../../utils'
import UploadPoster from '../../../common/UploadPoster'
import { uploadGallery } from '../../../../api/uploadFile/api'
import { IMAGE_TYPE } from '../../../../constants/imageType'
import { useMutation } from '@apollo/client'
import { UPDATE_MOVIE_EPISODE } from '../../../../api/graphql/movieEpisode'
import { mapEpisodeUpdate } from '../table/mapper'
import UploadMovie from './videoUploadTab'
import { useMainManagementContext } from '../../../../context/management/managementContext'

const UpdateEpisodeModal = () => {
    const {
        formMode,
        setFormMode,
        formData,
        setFormData,
        dataMovie,
        dataSuggest,
        refetchSuggest,
        refetchEpisodes
    } = useMovieEpisodeContext()
    const { addMovieUploading } = useMainManagementContext()
    const [form] = useForm()
    const [videoFile, setVideoFile] = useState({})
    const [trailerFile, setTrailerFile] = useState({})
    const [subtitleFile, setSubtitleFile] = useState({})
    const [encodeFile, setEncodeFile] = useState({})
    const [updateEpisode] = useMutation(UPDATE_MOVIE_EPISODE)

    const movieUpload = useMemo(() => {
        return {
            name: dataMovie?.title,
            episodeId: formData?.id,
            episodeNumber: formData?.episodeNumber,
            episodeName: formData?.name
        }
    }, [formData])

    const posterUrl = useMemo(() => {
        const posters = formData?.posters || []
        return posters?.find((poster) => poster.type === IMAGE_TYPE.POSTER)?.url
    }, [formData])

    useEffect(() => {
        if (formMode === FORM_KEYS.CREATE) {
            refetchSuggest()
            if (dataSuggest) {
                form.setFieldsValue({
                    episodeNumber: dataSuggest?.episodeNumber,
                    episodeOrder: dataSuggest?.episodeOrder
                })
            }
        }
    }, [dataSuggest, formMode])

    // Cleanup object URLs when component unmounts or when form data changes
    useEffect(() => {
        return () => {
            if (videoFile.originFileObj && videoFile.url) {
                URL.revokeObjectURL(videoFile.url)
            }
            if (trailerFile.originFileObj && trailerFile.url) {
                URL.revokeObjectURL(trailerFile.url)
            }
            if (subtitleFile.originFileObj && subtitleFile.url) {
                URL.revokeObjectURL(subtitleFile.url)
            }
        }
    }, [])

    useEffect(() => {
        if (formData) {
            form.setFieldsValue(formData)
            if (formData.video?.url) {
                setVideoFile({
                    uid: formData.video?.id,
                    name: formData.video?.name,
                    status: 'done',
                    url: formData.video.url,
                    isYoutube: isYoutubeUrl(formData.video.url)
                })
            }
            if (formData.trailer?.url) {
                setTrailerFile({
                    uid: formData.trailer?.id,
                    name: formData.trailer?.name,
                    status: 'done',
                    url: formData.trailer.url,
                    isYoutube: isYoutubeUrl(formData.trailer.url)
                })
            }
            if (formData.subtitles?.url) {
                setSubtitleFile({
                    uid: formData.subtitles?.id,
                    name: formData.subtitles?.name,
                    status: 'done',
                    url: formData.subtitles.url
                })
            }
        }
    }, [formData])

    const openModal = useMemo(() => {
        return [FORM_KEYS.CREATE, FORM_KEYS.UPDATE].includes(formMode)
    }, [formMode])

    const onCancel = () => {
        setFormMode(FORM_KEYS.NONE)
        setFormData({})
        setVideoFile({})
        setTrailerFile({})
        setSubtitleFile({})
        form.resetFields()
    }

    const tabItems = [
        {
            key: '1',
            label: 'Video',
            children: (
                <EpisodeVideoTab
                    form={form}
                    videoFile={videoFile}
                    setVideoFile={setVideoFile}
                />
            )
        },
        formData?.id &&
            formMode === FORM_KEYS.UPDATE && {
                key: '2',
                label: 'Encode',
                children: (
                    <UploadMovie
                        videoFile={encodeFile}
                        movie={movieUpload}
                        setVideoFile={setEncodeFile}
                        addMovieUploading={addMovieUploading}
                    />
                )
            },
        {
            key: '3',
            label: 'Phụ đề',
            children: (
                <EpisodeSubtitleTab
                    form={form}
                    subtitleFile={subtitleFile}
                    setSubtitleFile={setSubtitleFile}
                />
            )
        }
    ]

    const handleUploadPoster = async (formData) => {
        try {
            const { success, data } = await uploadGallery(formData)

            if (success) {
                form.setFieldsValue({
                    posters: [
                        {
                            id: data?.id,
                            name: data?.fileName,
                            format: data?.fileExtension,
                            type: IMAGE_TYPE.POSTER,
                            url: data?.fileDownloadUri
                        }
                    ]
                })
            }

            return data
        } catch (error) {
            console.error('Upload error:', error)
            message.error(error?.response?.data?.message || 'Tải lên thất bại')
            return null
        }
    }

    const handleOnOk = () => {
        form.validateFields()
            .then((values) => {
                handleUpdateEpisode(values)
            })
            .catch((err) => {
                console.log('Error:', err)
            })
    }

    const handleUpdateEpisode = (values) => {
        const episode = mapEpisodeUpdate(values, formData?.id)

        updateEpisode({
            variables: {
                movieId: dataMovie?.id,
                movieEpisode: episode
            }
        })
            .then((res) => {
                console.log(res)
                onCancel()
                refetchEpisodes()
                message.success('Cập nhật thành công')
            })
            .catch((err) => {
                console.log('Error:', err)
            })
    }

    return (
        <Modal
            title="Cập nhật tập phim"
            open={openModal}
            onCancel={onCancel}
            onOk={handleOnOk}
            width={1000}
        >
            <Form form={form} title="form" layout="vertical">
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <Form.Item name="posters" label="">
                            <UploadPoster
                                title="Poster"
                                ratio={16 / 9}
                                previewUrl={posterUrl}
                                onUpload={handleUploadPoster}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={18}>
                        <Row gutter={[16, 16]}>
                            <Col span={12}>
                                <Form.Item
                                    name="episodeNumber"
                                    label="Số tập"
                                    rules={[{ required: true }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="episodeOrder"
                                    label="Thứ tự tập"
                                    initialValue={1}
                                >
                                    <Input />
                                </Form.Item>

                                <Form.Item
                                    name="description"
                                    label="Nội dung"
                                    rules={[{ required: true }]}
                                >
                                    <Input.TextArea rows={4} />
                                </Form.Item>
                            </Col>
                            <Col span={12}>
                                <Form.Item
                                    name="name"
                                    label="Tên tập phim"
                                    rules={[{ required: true }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item
                                    name="runtime"
                                    label="Thời lượng"
                                    rules={[{ required: true }]}
                                >
                                    <Input />
                                </Form.Item>
                                <Form.Item name="metadata" label="Metadata">
                                    <Input.TextArea rows={4} />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Col>
                </Row>
                <Row gutter={[16, 16]}>
                    <Col span={24}>
                        <Tabs
                            defaultActiveKeys={'1'}
                            type={'line'}
                            items={tabItems}
                        />
                    </Col>
                </Row>
            </Form>
        </Modal>
    )
}

export default UpdateEpisodeModal
