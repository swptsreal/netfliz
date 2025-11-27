import { Col, Form, Image, Input, Modal, Row, Tabs } from 'antd'
import { useMovieEpisodeContext } from '../../../../context/management/movieEpisodeContext'
import { useEffect, useMemo, useState } from 'react'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useForm } from 'antd/es/form/Form'
import defaultPoster from '../../../../assets/img/witcher.jpg'
import EpisodeVideoTab from './videoTab'
import EpisodeSubtitleTab from './subtitleTab'
import { isYoutubeUrl } from '../../../../utils'

const defaultFiles = [
    {
        uid: '-1',
        name: 'image.png',
        status: 'done',
        url: defaultPoster
    }
]

const UpdateEpisodeModal = () => {
    const { formMode, setFormMode, formData, setFormData } =
        useMovieEpisodeContext()
    const [form] = useForm()
    const [videoFiles, setVideoFiles] = useState([])
    const [trailerFiles, setTrailerFiles] = useState([])
    const [subtitleFiles, setSubtitleFiles] = useState(defaultFiles)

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

    const onFinish = () => {
        form.validateFields((err, values) => {
            if (!err) {
                console.log('Received values of form:', values)
            }
        }).then((values) => {
            console.log('Received values of form:', values)
        })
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

    return (
        <Modal title="update" open={openModal} onCancel={onCancel} width={1000}>
            <Form
                form={form}
                title="form"
                layout="vertical"
                onFinish={onFinish}
            >
                <Row gutter={[16, 16]}>
                    <Col span={6}>
                        <Image src={defaultFiles[0].url} />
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
