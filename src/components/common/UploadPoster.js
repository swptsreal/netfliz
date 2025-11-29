import React, { useCallback, useEffect, useState } from 'react'
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons'
import { Image, message, Typography, Upload } from 'antd'
import ImgCrop from 'antd-img-crop'
import PropTypes from 'prop-types'
import { getBase64 } from '../../utils'

/**
 * UploadPoster Component
 * @param {Object} props - Component props
 * @param {string} props.title - Title to display below the uploader
 * @param {number} props.ratio - Aspect ratio for the image crop (width/height)
 * @param {string} props.previewUrl - URL of the current image to display
 * @param {function(FormData): Promise<{url: string}>} props.onUpload - Async function to handle file upload
 * @param {number} [props.maxSizeMB=2] - Maximum file size in MB (default: 2MB)
 * @param {string[]} [props.acceptTypes=['image/jpeg', 'image/png']] - Accepted MIME types
 */
const UploadPoster = ({
    title,
    ratio = 2 / 3,
    previewUrl,
    onUpload,
    maxSizeMB = 2,
    acceptTypes = ['image/jpeg', 'image/png']
}) => {
    const [fileList, setFileList] = useState([])
    const [uploading, setUploading] = useState(false)
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')

    useEffect(() => {
        if (previewUrl) {
            setFileList([
                {
                    uid: '-1',
                    name: 'Poster',
                    status: 'done',
                    url: previewUrl
                }
            ])
        }
    }, [previewUrl])

    const handlePreview = useCallback((file) => {
        if (!file.url && !file.preview) {
            file.preview = getBase64(file.originFileObj)
        }
        setPreviewImage(file.url || file.preview)
        setPreviewOpen(true)
    }, [])

    const handleChange = useCallback(({ file, fileList: newFileList }) => {
        // Update file list with current status
        const updatedFileList = newFileList.map((item) => ({
            ...item,
            status: item.uid === file.uid ? file.status : item.status,
            url: item.response?.url || item.url
        }))

        setFileList(updatedFileList)
    }, [])

    const handleBeforeUpload = useCallback(
        (file) => {
            const isValidType = acceptTypes.includes(file.type)
            if (!isValidType) {
                message.error(`Chỉ chấp nhận file: ${acceptTypes.join(', ')}`)
                return Upload.LIST_IGNORE
            }

            const isWithinSizeLimit = file.size / 1024 / 1024 < maxSizeMB
            if (!isWithinSizeLimit) {
                message.error(`Kích thước file tối đa ${maxSizeMB}MB`)
                return Upload.LIST_IGNORE
            }

            return true
        },
        [acceptTypes, maxSizeMB]
    )

    const handleUpload = useCallback(
        async (file) => {
            if (!file?.file) return

            const formData = new FormData()
            formData.append('file', file.file)

            try {
                setUploading(true)
                const data = await onUpload(formData)

                if (data?.fileDownloadUri) {
                    file.onSuccess(data, file.file)
                    return data
                }

                console.log('Upload failed: No URL returned')
            } catch (error) {
                console.error('Upload error:', error)
                message.error(
                    error?.response?.data?.message || 'Tải lên thất bại'
                )
                file.onError(error)
                // Remove the failed file
                setFileList((prev) =>
                    prev.filter((item) => item.uid !== file.file.uid)
                )
            } finally {
                setUploading(false)
            }
        },
        [onUpload]
    )

    return (
        <>
            <ImgCrop rotationSlider quality={1} aspect={ratio}>
                <Upload
                    customRequest={handleUpload}
                    listType="picture-card"
                    fileList={fileList}
                    onChange={handleChange}
                    beforeUpload={handleBeforeUpload}
                    onPreview={handlePreview}
                    accept={acceptTypes.join(',')}
                    disabled={uploading}
                >
                    {fileList.length >= 1 ? null : (
                        <div>
                            {uploading ? <LoadingOutlined /> : <PlusOutlined />}
                            <div style={{ marginTop: 8 }}>Tải lên</div>
                        </div>
                    )}
                </Upload>
            </ImgCrop>
            <Typography.Text type="secondary">{title}</Typography.Text>
            {previewImage && (
                <Image
                    wrapperStyle={{
                        display: 'none'
                    }}
                    preview={{
                        visible: previewOpen,
                        onVisibleChange: (visible) => setPreviewOpen(visible),
                        afterOpenChange: (visible) =>
                            !visible && setPreviewImage('')
                    }}
                    src={previewImage}
                />
            )}
        </>
    )
}

UploadPoster.propTypes = {
    title: PropTypes.string,
    ratio: PropTypes.number,
    previewUrl: PropTypes.string,
    onUpload: PropTypes.func.isRequired,
    maxSizeMB: PropTypes.number,
    acceptTypes: PropTypes.arrayOf(PropTypes.string)
}

export default UploadPoster
