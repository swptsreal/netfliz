import { Button, Col, Form, Input, Row, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { useState } from 'react'

const EpisodeVideoTab = ({
    form,
    videoFiles,
    setVideoFiles,
    isTrailer = false
}) => {
    const [currentVideoUrl, setCurrentVideoUrl] = useState('')
    const formName = isTrailer ? 'trailer' : 'video'
    const itemName = formName[0]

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

    // Extract YouTube video ID from URL
    const getYoutubeId = (url) => {
        const regExp =
            /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
        const match = url.match(regExp)
        return match && match[2].length === 11 ? match[2] : null
    }

    // Check if URL is from YouTube
    const isYoutubeUrl = (url) => {
        return url.match(/(youtube\.com|youtu\.be)/i)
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
                                vDrm: JSON.stringify(
                                    {
                                        type: 'Standard',
                                        protection: 'AES-128',
                                        keyRotation: 'Enabled',
                                        ...metadata
                                    },
                                    null,
                                    2
                                ),
                                vRendition: JSON.stringify(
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

    const handleUrlChange = (e) => {
        const url = e.target.value.trim()
        if (url) {
            // Create a file-like object for the URL
            const urlFile = {
                uid: 'url-video',
                name: 'video-from-url',
                status: 'done',
                url: url,
                isUrl: true,
                isYoutube: isYoutubeUrl(url)
            }
            setVideoFiles([urlFile])
            setCurrentVideoUrl(url)
        } else {
            setVideoFiles([])
            setCurrentVideoUrl('')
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
                <Form.Item name={`${itemName}Url`} label="Url">
                    <Input
                        placeholder="Nhập url hoặc tải lên để lấy url"
                        onChange={handleUrlChange}
                        value={currentVideoUrl}
                    />
                </Form.Item>
                <Form.Item name={`${itemName}Drm`} label="DRM">
                    <Input.TextArea />
                </Form.Item>
                <Form.Item name={`${itemName}Rendition`} label="Rendition">
                    <Input.TextArea />
                </Form.Item>
            </Col>
        </Row>
    )
}

export default EpisodeVideoTab
