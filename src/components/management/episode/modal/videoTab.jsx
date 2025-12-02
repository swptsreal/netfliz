import { Button, Col, Form, Input, Row, Tooltip, Upload } from 'antd'
import { QuestionCircleOutlined, UploadOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { getYoutubeId, isYoutubeUrl } from '../../../../utils'
import { uploadMovie } from '../../../../api/uploadFile/api'

const EpisodeVideoTab = ({
    form,
    videoFile,
    setVideoFile,
    isTrailer = false
}) => {
    const [currentVideoUrl, setCurrentVideoUrl] = useState('')
    const [uploading, setUploading] = useState(false)
    const formName = isTrailer ? 'trailer' : 'video'
    const itemName = formName[0]
    const urlKey = `${itemName}Url`
    const drmKey = `${itemName}Drm`
    const renditionKey = `${itemName}Rendition`

    const getVideoMetadata = (file) => {
        return new Promise((resolve) => {
            const video = document.createElement('video')
            video.preload = 'metadata'

            video.onloadedmetadata = () => {
                const duration = video.duration
                const width = video.videoWidth
                const height = video.videoHeight
                const aspectRatio =
                    width && height ? (width / height).toFixed(2) : 0

                resolve({
                    duration,
                    resolution: `${width}x${height}`,
                    aspectRatio,
                    mimeType: file.type || 'video/mp4',
                    size: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
                })
                URL.revokeObjectURL(URL.createObjectURL(file))
            }

            video.onerror = () => {
                resolve({
                    error: 'Could not load video metadata'
                })
            }

            video.src = URL.createObjectURL(file)
        })
    }

    const handleChange = async ({ file, fileList }) => {
        if (!fileList || fileList.length === 0) {
            // Clean up the old file URL if it exists
            if (videoFile?.originFileObj && videoFile?.url) {
                URL.revokeObjectURL(videoFile.url)
            }
            setVideoFile(null)
            updateFormValues(undefined, '')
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
                        [drmKey]: JSON.stringify(
                            {
                                type: 'Standard',
                                protection: 'AES-128',
                                keyRotation: 'Enabled',
                                ...metadata
                            },
                            null,
                            2
                        ),
                        [renditionKey]: JSON.stringify(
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
        // updateFormValues(newFile, newFile.url)
    }

    const handleRemove = () => {
        // Clean up the object URL if this was a local file
        if (videoFile?.originFileObj && videoFile?.url) {
            URL.revokeObjectURL(videoFile.url)
        }

        // Clear the video file
        setVideoFile(null)
        updateFormValues(undefined, '')
        removeDRM()
    }

    const handleUrlChange = (value) => {
        const url = value.trim()
        if (url) {
            // Create a file-like object for the URL
            const urlFile = {
                uid: 'url-video',
                name: 'video-from-url',
                status: 'done',
                url: url,
                isYoutube: isYoutubeUrl(url)
            }
            setVideoFile(urlFile)
            setCurrentVideoUrl(url)
            updateFormValues(urlFile, url)
        } else {
            setVideoFile(null)
            setCurrentVideoUrl('')
            updateFormValues(undefined, '')
        }
    }

    /**
     * Updates the form values for video, trailer, or subtitle
     *
     * @param {Object} file - File object
     * @param {string} url - URL of the file
     */
    const updateFormValues = (file, url) => {
        form.setFieldsValue({
            [formName]: file,
            [urlKey]: url
        })
    }

    const removeDRM = () => {
        form.setFieldsValue({
            [drmKey]: '',
            [renditionKey]: ''
        })
    }

    const handleUploadVideo = ({ file, onSuccess, onError, onProgress }) => {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', isTrailer ? 'trailers' : 'movies')
        setUploading(true)

        uploadMovie(formData, {
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round(
                    (progressEvent.loaded * 100) / (progressEvent.total || 1)
                )
                onProgress({ percent: percentCompleted }, file)
            }
        })
            .then((response) => {
                // Set the fileDownloadUri to the form field
                const { success, data } = response
                if (success) {
                    // Update the file with the server response
                    const updatedFile = {
                        ...videoFile,
                        fileId: data.id,
                        format: data.fileExtension,
                        url: data.fileDownloadUri,
                        response: data
                    }
                    setVideoFile(updatedFile)
                    updateFormValues(updatedFile, data.fileDownloadUri)
                    onSuccess(response, file)
                }
                setUploading(false)
            })
            .catch((error) => {
                console.error('Upload error:', error)
                onError(error)
                setUploading(false)
            })

        return {
            abort() {
                console.log('Upload aborted')
            }
        }
    }

    const urlLabel = (
        <span>
            Url{' '}
            <Tooltip title="Hỗ trợ video youtube">
                <QuestionCircleOutlined />
            </Tooltip>
        </span>
    )

    return (
        <Row gutter={[16, 16]}>
            <Col span={12}>
                <Form.Item name={formName} label="">
                    <Upload
                        accept="video/*"
                        listType="picture"
                        fileList={videoFile ? [videoFile] : []}
                        onChange={handleChange}
                        onRemove={handleRemove}
                        maxCount={1}
                        customRequest={(options) => handleUploadVideo(options)}
                    >
                        <Button type="primary" icon={<UploadOutlined />}>
                            Upload
                        </Button>
                    </Upload>
                </Form.Item>
                <div style={{ marginTop: 16 }}>
                    {videoFile?.url ? (
                        videoFile.isYoutube ? (
                            <div
                                style={{
                                    width: '100%',
                                    height: '300px',
                                    backgroundColor: '#000',
                                    borderRadius: '4px',
                                    overflow: 'hidden'
                                }}
                            >
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={`https://www.youtube.com/embed/${getYoutubeId(videoFile.url)}`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    title="YouTube video player"
                                />
                            </div>
                        ) : (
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
                        )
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
                <Form.Item name={urlKey} label={urlLabel}>
                    <Input
                        placeholder="Nhập url hoặc tải lên để lấy url"
                        onChange={(e) => handleUrlChange(e.target.value)}
                        value={currentVideoUrl}
                        disabled={uploading}
                    />
                </Form.Item>
                <Form.Item name={drmKey} label="DRM">
                    <Input.TextArea placeholder="Thông tin DRM (nếu có)" />
                </Form.Item>
                <Form.Item name={renditionKey} label="Thông số kỹ thuật">
                    <Input.TextArea placeholder="Thông số kỹ thuật (nếu có)" />
                </Form.Item>
            </Col>
        </Row>
    )
}

export default EpisodeVideoTab
