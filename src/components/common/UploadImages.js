import React, { useEffect, useMemo, useState } from 'react'
import { Form, Image, message, Typography, Upload } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import ImgCrop from 'antd-img-crop'
import PropTypes from 'prop-types'
import { getBase64 } from '../../utils'
import { isArray } from 'lodash'
import { IMAGE_TYPE } from '../../constants/imageType'
import { uploadGallery, uploadPoster } from '../../api/uploadFile/api'

const { Text } = Typography

const UploadImages = ({ form, title, type, maxCount, maxFileSize = 5 }) => {
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')
    const [fileList, setFileList] = useState([])

    const formName = useMemo(() => {
        return type === IMAGE_TYPE.GALLERY ? 'gallery' : 'posters'
    }, [type])

    const images = useMemo(() => {
        return form.getFieldValue(formName) || []
    }, [form.getFieldValue(formName)])

    const ratio = useMemo(() => {
        return type === IMAGE_TYPE?.POSTER ? 2 / 3 : 16 / 9
    }, [type])

    useEffect(() => {
        if (isArray(images) && images?.length > 0) {
            setFileListData()
        }
    }, [images])

    const setFileListData = () => {
        if (type !== IMAGE_TYPE.GALLERY) {
            const poster = images?.find((item) => item.type === type)
            setFileList([
                {
                    uid: '-1',
                    name: 'Poster',
                    status: 'done',
                    url: poster?.url
                }
            ])
        } else {
            setFileList(
                images?.map((image) => {
                    return {
                        uid: image?.id,
                        name: 'Gallery',
                        status: 'done',
                        url: image?.url
                    }
                })
            )
        }
    }

    const handlePreview = async (file) => {
        if (!file.url && !file.preview) {
            file.preview = await getBase64(file.originFileObj)
        }
        setPreviewImage(file.url || file.preview)
        setPreviewOpen(true)
    }

    const handleChange = ({ fileList: newFileList }) => {
        setFileList(
            newFileList?.map((file) => {
                if (file.response) {
                    file.url = file.response.url
                }
                return file
            })
        )
    }

    const validateFile = (file) => {
        const isImage = file.type.startsWith('image/')
        if (!isImage) {
            message.error('You can only upload image files!')
            return false
        }

        console.log('file size', file.size)

        const validSize = file.size / 1024 / 1024 < maxFileSize
        if (!validSize) {
            message.error('Image must be smaller than 5MB!')
            return false
        }

        return true
    }

    const handleUpload = async (file) => {
        if (!file?.file) return

        // Validate file before upload
        if (!validateFile(file.file)) {
            // Remove the invalid file from fileList
            setFileList(fileList.filter((item) => item.uid !== file.file.uid))
            return
        }

        const formData = new FormData()
        formData.append('file', file?.file)

        // for gallery
        if (type === IMAGE_TYPE.GALLERY) {
            handleUploadGallery(formData)
        } else {
            // Upload + auto resize for poster/backdrop/landscape/thumbnail
            await handleUploadPoster(formData)
        }
    }

    const handleUploadGallery = (formData) => {
        uploadGallery(formData)
            .then(({ success, data }) => {
                if (success) {
                    setGallery(data)
                }
            })
            .catch((err) => {
                console.log('err', err)
                message.error(err?.response?.data?.message || 'Upload failed')
                // Remove the failed upload from fileList
                setFileList(
                    fileList.filter((file) => file.status !== 'uploading')
                )
            })
    }

    const handleUploadPoster = async (formData) => {
        await uploadPoster(formData)
            .then(({ success, data }) => {
                if (success) {
                    setImages(data)
                }
            })
            .catch((err) => {
                console.log('err', err)
                message.error(err?.response?.data?.message || 'Upload failed')
                // Remove the failed upload from fileList
                setFileList(
                    fileList.filter((file) => file.status !== 'uploading')
                )
            })
    }

    const setGallery = (data) => {
        if (!data) return

        form.setFieldValue(formName, [
            ...images,
            {
                id: data?.id,
                type: IMAGE_TYPE.GALLERY,
                url: data?.fileDownloadUri
            }
        ])

        setFileListData()
    }

    const setImages = (data) => {
        if (!data || !isArray(data)) return

        const images = data.map((item) => {
            let type

            switch (item?.fileCategory) {
                case '320':
                    type = IMAGE_TYPE.THUMBNAIL
                    break
                case '640':
                    type = IMAGE_TYPE.POSTER
                    break
                case '1024':
                    type = IMAGE_TYPE.LANDSCAPE
                    break
                case 'original':
                    type = IMAGE_TYPE.BACKDROP
                    break
                default:
                    type = IMAGE_TYPE.POSTER
            }

            return {
                id: item?.id,
                type: type,
                url: item?.fileDownloadUri,
                format: item?.fileExtension,
                name: item?.fileName
            }
        })

        // set images to form
        form.setFieldValue(formName, images)
        setFileListData()
    }

    const uploadButton = (
        <button
            style={{
                border: 0,
                background: 'none'
            }}
            type="button"
        >
            <PlusOutlined />
            <div
                style={{
                    marginTop: 8
                }}
            >
                Upload
            </div>
        </button>
    )

    return (
        <div>
            <Form.Item name={formName}>
                <ImgCrop rotationSlider quality={1} aspect={ratio}>
                    <Upload
                        customRequest={(file) => handleUpload(file)}
                        listType="picture-card"
                        fileList={fileList}
                        onPreview={handlePreview}
                        onChange={handleChange}
                    >
                        {fileList.length >= maxCount ? null : uploadButton}
                    </Upload>
                </ImgCrop>
                <Text type="secondary">{title}</Text>
            </Form.Item>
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
        </div>
    )
}

UploadImages.propTypes = {
    form: PropTypes.object.isRequired,
    type: PropTypes.number.isRequired,
    maxCount: PropTypes.number
}

UploadImages.defaultProps = {
    maxCount: 1,
    type: IMAGE_TYPE.POSTER
}

export default UploadImages
