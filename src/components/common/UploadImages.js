import React, { useEffect, useState } from 'react'
import { Flex, Form, Image, message, Spin, Typography, Upload } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import ImgCrop from 'antd-img-crop'
import PropTypes from 'prop-types'
import { getBase64 } from '../../utils'
import { uploadFile } from '../../api/uploadFile/api'

const { Text } = Typography

const UploadImages = ({ images, form, required }) => {
    const [previewOpen, setPreviewOpen] = useState(false)
    const [previewImage, setPreviewImage] = useState('')
    const [fileList, setFileList] = useState([])
    const [uploading, setUploading] = useState(false)

    useEffect(() => {
        if (images) {
            setFileList([
                {
                    uid: '-1',
                    name: 'Image',
                    status: 'done',
                    url: images
                }
            ])
        } else {
            setFileList([])
        }
    }, [images])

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
                return {
                    ...file,
                    status: 'done'
                }
            })
        )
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

    const handleUpload = async (file) => {
        const formData = new FormData()
        formData.append('file', file?.file)
        formData.append('objectId', 0)

        setUploading(true)

        await uploadFile(formData)
            .then((res) => {
                console.log('res', res)
                if (file && form && res?.id) {
                    form.setFieldValue('fileThumbnail', res?.id)
                }
            })
            .catch((err) => {
                console.log('err', err)
                message.error('Upload failed: ' + err.detail)
            })
            .finally(() => setUploading(false))
    }

    return (
        <div className={'h-[300px]'}>
            <Form.Item
                name="fileThumbnail"
                rules={[
                    {
                        required: required,
                        message: 'Please upload a thumbnail!'
                    }
                ]}
            >
                <Flex align="center" justify={'center'} vertical>
                    <ImgCrop rotationSlider>
                        <Spin spinning={uploading}>
                            <Upload
                                customRequest={(file) => handleUpload(file)}
                                listType="picture-card"
                                fileList={fileList}
                                onPreview={handlePreview}
                                onChange={handleChange}
                                className={'ms-upload-song-image'}
                            >
                                {fileList.length >= 1 ? null : uploadButton}
                            </Upload>
                        </Spin>
                    </ImgCrop>
                    <Text type="secondary">Upload a thumbnail</Text>
                </Flex>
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
    images: PropTypes.string,
    form: PropTypes.object,
    required: PropTypes.bool
}

UploadImages.defaultProps = {
    required: false
}

export default UploadImages
