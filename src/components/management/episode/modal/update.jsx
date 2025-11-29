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
import { MOVIE_KEYS } from '../../../../constants/movieKeys'
import { stripTypename } from '@apollo/client/utilities'

const UpdateEpisodeModal = () => {
    const { formMode, setFormMode, formData, setFormData, dataMovie } =
        useMovieEpisodeContext()
    const [form] = useForm()
    const [videoFiles, setVideoFiles] = useState([])
    const [trailerFiles, setTrailerFiles] = useState([])
    const [subtitleFiles, setSubtitleFiles] = useState([])
    const [updateEpisode] = useMutation(UPDATE_MOVIE_EPISODE)

    const posterUrl = useMemo(() => {
        const posters = formData?.posters || []
        return posters?.find((poster) => poster.type === IMAGE_TYPE.POSTER)?.url
    }, [formData])

    // Cleanup object URLs when component unmounts or when form data changes
    useEffect(() => {
        return () => {
            videoFiles.forEach((file) => {
                if (file.originFileObj && file.url) {
                    URL.revokeObjectURL(file.url)
                }
            })
            trailerFiles.forEach((file) => {
                if (file.originFileObj && file.url) {
                    URL.revokeObjectURL(file.url)
                }
            })
        }
    }, [])

    useEffect(() => {
        if (formData) {
            form.setFieldsValue(formData)
            if (formData.video?.url) {
                setVideoFiles([
                    {
                        uid: '1',
                        name: 'video.mp4',
                        status: 'done',
                        url: formData.video.url,
                        isYoutube: isYoutubeUrl(formData.video.url)
                    }
                ])
            }
            if (formData.trailer?.url) {
                setTrailerFiles([
                    {
                        uid: '1',
                        name: 'trailer.mp4',
                        status: 'done',
                        url: formData.trailer.url,
                        isYoutube: isYoutubeUrl(formData.video.url)
                    }
                ])
            }
            if (formData.subtitles?.url) {
                setSubtitleFiles([
                    {
                        uid: '2',
                        name: 'subtitle.sub',
                        status: 'done',
                        url: formData.subtitles.url
                    }
                ])
            }
        }
    }, [formData])

    const openModal = useMemo(() => {
        return [FORM_KEYS.CREATE, FORM_KEYS.UPDATE].includes(formMode)
    }, [formMode])

    const onCancel = () => {
        setFormMode(FORM_KEYS.NONE)
        setFormData({})
        form.resetFields()
    }

    console.log('formValues', form.getFieldsValue(), formData)
    console.log('videoFile', videoFiles)

    const tabItems = [
        {
            key: '1',
            label: 'Video',
            children: (
                <EpisodeVideoTab
                    form={form}
                    videoFiles={videoFiles}
                    setVideoFiles={setVideoFiles}
                />
            )
        },
        {
            key: '2',
            label: 'Trailer',
            children: (
                <EpisodeVideoTab
                    form={form}
                    videoFiles={trailerFiles}
                    setVideoFiles={setTrailerFiles}
                    isTrailer={true}
                />
            )
        },
        {
            key: '3',
            label: 'Phụ đề',
            children: (
                <EpisodeSubtitleTab
                    form={form}
                    subtitleFiles={subtitleFiles}
                    setSubtitleFiles={setSubtitleFiles}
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
        // merge video, trailer, subtitle
        const assets = []
        const posters = []

        if (values?.video) {
            assets.push({
                id: values?.video?.id,
                url: values?.vUrl,
                drm: values?.vDrm,
                renditions: values?.vRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.VIDEO
            })
        }

        if (values?.trailer) {
            assets.push({
                id: values?.trailer?.id,
                url: values?.tUrl,
                drm: values?.tDrm,
                renditions: values?.tRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.TRAILER
            })
        }

        if (values?.subtitles) {
            assets.push({
                id: values?.subtitles?.id,
                url: values?.sUrl,
                drm: values?.sDrm,
                renditions: values?.sRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.SUBTITLE
            })
        }

        if (values?.posters) {
            const posters = values?.posters.map((poster) =>
                stripTypename(poster)
            )
            posters.push(...posters)
        }

        const episode = {
            id: formData?.id,
            name: values.name,
            description: values.description,
            episodeNumber: values.episodeNumber,
            episodeOrder: values.episodeOrder,
            runtime: values.runtime,
            metadata: values.metadata,
            assets,
            posters
        }

        updateEpisode({
            variables: {
                movieId: dataMovie?.id,
                movieEpisode: episode
            }
        })
            .then((res) => {
                console.log(res)
                onCancel()
                message.success('Cập nhật thành công')
            })
            .catch((err) => {
                console.log('Error:', err)
                message.error(err?.message || 'Cập nhật thất bại')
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
