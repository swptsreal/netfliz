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
    const [videoFile, setVideoFile] = useState({})
    const [trailerFile, setTrailerFile] = useState({})
    const [subtitleFile, setSubtitleFile] = useState({})
    const [updateEpisode] = useMutation(UPDATE_MOVIE_EPISODE)

    const posterUrl = useMemo(() => {
        const posters = formData?.posters || []
        return posters?.find((poster) => poster.type === IMAGE_TYPE.POSTER)?.url
    }, [formData])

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
        form.resetFields()
    }

    console.log('formValues', form.getFieldsValue(), formData)
    console.log('videoFile', videoFile)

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
        {
            key: '2',
            label: 'Trailer',
            children: (
                <EpisodeVideoTab
                    form={form}
                    videoFile={trailerFile}
                    setVideoFile={setTrailerFile}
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

            console.log('from values ', form.getFieldsValue())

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

        console.log('form values', values)

        if (values?.video) {
            const fileResponse = values?.video?.file?.response?.data

            assets.push({
                id: values?.video?.id,
                fileId: values?.video?.fileId || fileResponse?.id,
                name: values?.video?.name || values?.video?.file?.name,
                format: values?.video?.type || values?.video?.file?.type,
                url: values?.vUrl,
                drm: values?.vDrm,
                renditions: values?.vRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.VIDEO
            })
        }

        if (values?.trailer) {
            const fileResponse = values?.trailer?.file?.response?.data

            assets.push({
                id: values?.trailer?.id,
                fileId: values?.trailer?.fileId || fileResponse?.id,
                name: values?.trailer?.name || values?.trailer?.file?.name,
                format: values?.trailer?.type || values?.trailer?.file?.type,
                url: values?.tUrl,
                drm: values?.tDrm,
                renditions: values?.tRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.TRAILER
            })
        }

        if (values?.subtitles) {
            const fileResponse = values?.subtitles?.file?.response?.data

            assets.push({
                id: values?.subtitles?.id,
                fileId: values?.subtitles?.fileId || fileResponse?.id,
                name: values?.subtitles?.name || values?.subtitles?.file?.name,
                format:
                    values?.subtitles?.type || values?.subtitles?.file?.type,
                url: values?.sUrl,
                drm: values?.sDrm,
                renditions: values?.sRendition,
                assetType: MOVIE_KEYS.ASSET_TYPE.SUBTITLE
            })
        }

        if (values?.posters) {
            const strip = values?.posters.map((poster) => stripTypename(poster))
            posters.push(...strip)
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

        console.log('episode', episode)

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
