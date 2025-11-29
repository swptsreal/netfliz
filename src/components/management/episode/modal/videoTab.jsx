import { Button, Col, Form, Input, Row, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { useState } from 'react'
import { getYoutubeId, isYoutubeUrl } from '../../../../utils'
import { uploadAsset } from '../../../../api/uploadFile/api'

const EpisodeVideoTab = ({
    form,
    videoFiles,
    setVideoFiles,
    isTrailer = false
}) => {
    const [currentVideoUrl, setCurrentVideoUrl] = useState('')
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

    const handleChange = async ({ fileList: newFileList }) => {
        if (!newFileList || newFileList.length === 0) {
            setVideoFiles([])
            return
        }

        const updatedFiles = []

        for (const file of newFileList) {
            // If it's a new file (not yet uploaded), create an object URL for preview
            if (file.originFileObj) {
                file.url = URL.createObjectURL(file.originFileObj)

                // Get video metadata for the first file
                if (
                    updatedFiles.length === 0 &&
                    file.originFileObj.type.startsWith('video/')
                ) {
                    try {
                        const metadata = await getVideoMetadata(
                            file.originFileObj
                        )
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
                }
            } else if (file.response) {
                file.url = file.response.url
            }
            updatedFiles.push(file)
        }

        // Revoke old object URLs to prevent memory leaks
        videoFiles.forEach((file) => {
            if (file.originFileObj && file.url) {
                URL.revokeObjectURL(file.url)
            }
        })

        setVideoFiles(updatedFiles)
    }

    const handleRemove = (file) => {
        // Clean up the object URL if this was a local file
        if (file.originFileObj && file.url) {
            URL.revokeObjectURL(file.url)
        }

        // Update the files state
        const updatedFiles = videoFiles.filter((f) => f.uid !== file.uid)
        setVideoFiles(updatedFiles)

        // Clear the video URL in the form if no files are left
        if (updatedFiles.length === 0) {
            form.setFieldsValue({
                video: undefined,
                vUrl: '',
                vDrm: '',
                vRendition: ''
            })
        }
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
            setVideoFiles([urlFile])
            setCurrentVideoUrl(url)
        } else {
            setVideoFiles([])
            setCurrentVideoUrl('')
        }
    }

    const handleUploadVideo = ({ file, onSuccess, onError, onProgress }) => {
        const formData = new FormData()
        formData.append('file', file)

        // Add additional data if needed
        formData.append('type', isTrailer ? 'trailer' : 'video')

        uploadAsset(formData, {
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
                    form.setFieldsValue({
                        [urlKey]: data.fileDownloadUri
                    })
                }
                onSuccess(response, file)
            })
            .catch((error) => {
                console.error('Upload error:', error)
                onError(error)
            })

        return {
            abort() {
                console.log('Upload aborted')
                // You might want to cancel the upload request here if possible
            }
        }
    }

    return (
        <Row gutter={[16, 16]}>
            <Col span={12}>
                <Form.Item name={formName} label="">
                    <Upload
                        accept="video/*"
                        listType="picture"
                        defaultFileList={videoFiles}
                        onChange={handleChange}
                        onRemove={handleRemove}
                        customRequest={(options) => handleUploadVideo(options)}
                    >
                        <Button type="primary" icon={<UploadOutlined />}>
                            Upload
                        </Button>
                    </Upload>
                </Form.Item>
                <div style={{ marginTop: 16 }}>
                    {videoFiles.length > 0 && videoFiles[0]?.url ? (
                        videoFiles[0].isYoutube ? (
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
                                    src={`https://www.youtube.com/embed/${getYoutubeId(videoFiles[0].url)}`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    title="YouTube video player"
                                />
                            </div>
                        ) : (
                            <video
                                key={videoFiles[0].uid}
                                src={videoFiles[0].url}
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
                <Form.Item name={urlKey} label="Url">
                    <Input
                        placeholder="Nhập url hoặc tải lên để lấy url"
                        onChange={(e) => handleUrlChange(e.target.value)}
                        value={currentVideoUrl}
                    />
                </Form.Item>
                <Form.Item name={drmKey} label="DRM">
                    <Input.TextArea />
                </Form.Item>
                <Form.Item name={renditionKey} label="Rendition">
                    <Input.TextArea />
                </Form.Item>
            </Col>
        </Row>
    )
}

export default EpisodeVideoTab
