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
 * @param {number} [props.maxSizeMB=2] - Maximum file size in MB (default: 5MB)
 * @param {string[]} [props.acceptTypes=['image/jpeg', 'image/png']] - Accepted MIME types
 */
const UploadPoster = ({
    title,
    ratio = 2 / 3,
    previewUrl,
    onUpload,
    maxSizeMB = 5,
    acceptTypes = ['image/jpeg', 'image/png']
}) => {
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')

    useEffect(() => {
        if (previewUrl) {
            setFile({
                uid: '-1',
                name: 'Poster',
                status: 'done',
                url: previewUrl
            })
        }
    }, [previewUrl])

    const handlePreview = useCallback(() => {
        if (!file?.url && !file?.preview) {
            file.preview = getBase64(file.originFileObj)
        }
        setPreviewImage(file?.url || file?.preview || '')
        setPreviewOpen(true)
    }, [file])

    const handleChange = useCallback(
        ({ file: currentFile, fileList: newFileList }) => {
            if (!newFileList || newFileList.length === 0) {
                // Clean up the old file URL if it exists
                if (file?.originFileObj && file?.url) {
                    URL.revokeObjectURL(file.url)
                }
                setFile(null)
                return
            }

            // Only keep the latest file
            const newFile = newFileList[newFileList.length - 1]

            // If it's a new file, create an object URL for preview
            if (newFile.originFileObj) {
                newFile.url = URL.createObjectURL(newFile.originFileObj)
            } else if (newFile.response) {
                newFile.url = newFile.response.url
            }

            // Clean up the old file URL if it exists
            if (file?.originFileObj && file?.url) {
                URL.revokeObjectURL(file.url)
            }

            setFile(newFile)
        },
        [file]
    )

    const handleBeforeUpload = useCallback(
        (file) => {
            const isValidType = acceptTypes.includes(file.type)
            if (!isValidType) {
                message.error(`Chỉ chấp nhận file: ${acceptTypes.join(', ')}`)
                return Upload.LIST_IGNORE
            }

            const isWithinSizeLimit = file.size / 1024 / 1024 < maxSizeMB

            console.log('file size', file.size)

            if (!isWithinSizeLimit) {
                message.error(`Kích thước file tối đa ${maxSizeMB}MB`)
                return Upload.LIST_IGNORE
            }

            return true
        },
        [acceptTypes, maxSizeMB]
    )

    const handleUpload = useCallback(
        async (uploadFile) => {
            if (!uploadFile?.file) return

            const formData = new FormData()
            formData.append('file', uploadFile.file)

            try {
                setUploading(true)
                const data = await onUpload(formData)

                if (data?.fileDownloadUri) {
                    // Update the file with the server response
                    const updatedFile = {
                        ...file,
                        id: data.id,
                        url: data.fileDownloadUri,
                        response: data
                    }
                    setFile(updatedFile)
                    uploadFile.onSuccess(data, uploadFile.file)
                    return data
                }

                console.log('Upload failed: No URL returned')
            } catch (error) {
                console.error('Upload error:', error)
                message.error(
                    error?.response?.data?.message || 'Tải lên thất bại'
                )
                uploadFile.onError(error)
                // Remove the failed file
                setFile(null)
            } finally {
                setUploading(false)
            }
        },
        [file, onUpload]
    )

    return (
        <>
            <ImgCrop rotationSlider quality={1} aspect={ratio}>
                <Upload
                    customRequest={handleUpload}
                    listType="picture-card"
                    fileList={file ? [file] : []}
                    onChange={handleChange}
                    beforeUpload={handleBeforeUpload}
                    onPreview={handlePreview}
                    accept={acceptTypes.join(',')}
                    disabled={uploading}
                    maxCount={1}
                >
                    {!file && (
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
