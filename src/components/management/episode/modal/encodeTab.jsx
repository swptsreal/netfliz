import { Button, Col, Form, Input, message, Row, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { uploadMovieToEncoder } from '../../../../api/uploadFile/api'
import { useForm } from 'antd/es/form/Form'
import { getVideoMetadata } from '../../../../utils'
import PropTypes from 'prop-types'
import { debounce, isEmpty } from 'lodash'
import { useMemo } from 'react'
import { useMainManagementContext } from '../../../../context/management/managementContext'

const UploadEncode = ({ videoFile = null, setVideoFile, movie }) => {
    const [form] = useForm()
    const { addMovieUploading } = useMainManagementContext()

    const videoFiles = useMemo(() => {
        return isEmpty(videoFile) ? null : [videoFile]
    }, [videoFile])

    const handleChange = async ({ file, fileList }) => {
        if (!fileList || fileList.length === 0) {
            // Clean up the old file URL if it exists
            if (videoFile?.originFileObj && videoFile?.url) {
                URL.revokeObjectURL(videoFile.url)
            }
            setVideoFile(null)
            return
        }

        // Only keep the latest file
        const newFile = fileList[fileList.length - 1]

        // If it's a new file (not yet uploaded), create an object URL for preview
        if (newFile.originFileObj) {
            newFile.url = URL.createObjectURL(newFile.originFileObj)

            // Get video metadata
            try {
                const metadata = await getVideoMetadata(newFile.originFileObj)
                if (!metadata.error) {
                    // Update form fields with video metadata
                    form.setFieldsValue({
                        drm: JSON.stringify(
                            {
                                type: 'Standard',
                                protection: 'AES-128',
                                keyRotation: 'Enabled',
                                ...metadata
                            },
                            null,
                            2
                        ),
                        rendition: JSON.stringify(
                            {
                                quality: 'HD',
                                codec: 'H.264',
                                bitrate: '2000-5000 kbps',
                                resolution: metadata.resolution,
                                aspectRatio: metadata.aspectRatio,
                                frameRate: '24-60 FPS'
                            },
                            null,
                            2
                        )
                    })
                }
            } catch (error) {
                console.error('Error getting video metadata:', error)
            }
        } else if (newFile.response) {
            newFile.url = newFile.response.url
        }

        // Clean up the old file URL if it exists
        if (videoFile?.originFileObj && videoFile?.url) {
            URL.revokeObjectURL(videoFile.url)
        }

        setVideoFile(newFile)
    }

    const handleRemove = () => {
        // Clean up the object URL if this was a local file
        if (videoFile?.originFileObj && videoFile?.url) {
            URL.revokeObjectURL(videoFile.url)
        }

        // Clear the video file
        setVideoFile(null)
        removeDRM()
    }

    const removeDRM = () => {
        form.setFieldsValue({
            drm: '',
            rendition: ''
        })
    }

    const handleUploadVideo = debounce(
        ({ file, onSuccess, onError, onProgress }) => {
            const values = form.getFieldsValue()

            const formData = new FormData()
            formData.append('file', file)
            formData.append('objectId', movie?.id)
            formData.append('objectType', movie?.type)
            formData.append('drm', values?.drm)
            formData.append('rendition', values?.rendition)

            uploadMovieToEncoder(formData, {
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round(
                        (progressEvent.loaded * 100) /
                            (progressEvent.total || 1)
                    )
                    onProgress({ percent: percentCompleted }, file)
                }
            })
                .then((response) => {
                    const { success, data } = response
                    if (success) {
                        onSuccess(response, file)

                        // set movie uploading info
                        addMovieUploading(movie)

                        message.success(
                            'Tải lên thành công, tiến trình sẽ được cập nhật ở góc dưới màn hình'
                        )
                    }
                })
                .catch((error) => {
                    console.error('Upload error:', error)
                    onError(error)
                })

            return {
                abort() {
                    console.log('Upload aborted')
                }
            }
        },
        300
    )

    return (
        <Row gutter={[16, 16]}>
            <Col span={12}>
                <Upload
                    accept="video/*"
                    listType="picture"
                    fileList={videoFiles}
                    onChange={handleChange}
                    onRemove={handleRemove}
                    maxCount={1}
                    customRequest={handleUploadVideo}
                >
                    <Button type="primary" icon={<UploadOutlined />}>
                        Upload
                    </Button>
                </Upload>
                <div style={{ marginTop: 16 }}>
                    {videoFile?.url ? (
                        <video
                            key={videoFile.uid}
                            src={videoFile.url}
                            controls
                            style={{
                                width: '100%',
                                maxHeight: '300px',
                                backgroundColor: '#000',
                                borderRadius: '4px'
                            }}
                        >
                            Your browser does not support the video tag.
                        </video>
                    ) : (
                        <div
                            style={{
                                width: '100%',
                                height: '300px',
                                backgroundColor: '#f0f0f0',
                                borderRadius: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#999',
                                border: '1px dashed #d9d9d9'
                            }}
                        >
                            No video selected
                        </div>
                    )}
                </div>
            </Col>
            <Col span={12}>
                <Form form={form} title={''} layout="vertical">
                    <Form.Item name={'drm'} label="DRM">
                        <Input.TextArea placeholder="Thông tin DRM (nếu có)" />
                    </Form.Item>
                    <Form.Item name={'rendition'} label="Thông số kỹ thuật">
                        <Input.TextArea placeholder="Thông số kỹ thuật (nếu có)" />
                    </Form.Item>
                </Form>
            </Col>
        </Row>
    )
}

UploadEncode.propTypes = {
    videoFile: PropTypes.object,
    setVideoFile: PropTypes.func,
    movie: PropTypes.object
}

export default UploadEncode
