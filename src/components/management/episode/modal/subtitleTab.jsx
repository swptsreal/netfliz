import { Button, Col, Form, Input, message, Row, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { uploadAsset } from '../../../../api/uploadFile/api'

const EpisodeSubtitleTab = ({ form, subtitleFiles, setSubtitleFiles }) => {
    const handleUploadSubtitle = ({ file, onSuccess, onError, onProgress }) => {
        const validTypes = ['.srt', '.vtt', '.ass']
        if (!validTypes.some((ext) => file.name.toLowerCase().endsWith(ext))) {
            message.error(
                'Chỉ chấp nhận file phụ đề có định dạng .srt, .vtt, .ass'
            )
            onError('Invalid file type')
            return {
                abort: () => {}
            }
        }

        // Validate file size (2MB)
        const maxSize = 2 * 1024 * 1024 // 2MB
        if (file.size > maxSize) {
            message.error('Kích thước file không được vượt quá 2MB')
            onError('File size too large')
            return {
                abort: () => {}
            }
        }

        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'subtitle')

        uploadAsset(formData, {
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round(
                    (progressEvent.loaded * 100) / (progressEvent.total || 1)
                )
                onProgress({ percent: percentCompleted }, file)
            }
        })
            .then((response) => {
                const { success, data } = response
                if (success && data?.fileDownloadUri) {
                    form.setFieldsValue({
                        sUrl: data.fileDownloadUri
                    })
                    message.success('Tải lên phụ đề thành công')
                    onSuccess(response, file)
                } else {
                    throw new Error('Không thể tải lên phụ đề')
                }
            })
            .catch((error) => {
                console.error('Upload error:', error)
                message.error(error?.message || 'Lỗi khi tải lên phụ đề')
                onError(error)
            })

        return {
            abort() {
                console.log('Upload aborted')
            }
        }
    }

    const handleRemove = (file) => {
        const updatedFiles = subtitleFiles.filter((f) => f.uid !== file.uid)
        setSubtitleFiles(updatedFiles)
        if (updatedFiles.length === 0) {
            form.setFieldsValue({
                sUrl: '',
                sDrm: '',
                sRendition: ''
            })
        }
    }

    return (
        <Row gutter={[16, 16]}>
            <Col span={12}>
                <Form.Item name="subtitles" label="">
                    <Upload
                        accept=".srt,.vtt,.ass"
                        fileList={subtitleFiles}
                        customRequest={handleUploadSubtitle}
                        onRemove={handleRemove}
                        maxCount={1}
                    >
                        <Button type="primary" icon={<UploadOutlined />}>
                            Tải lên phụ đề
                        </Button>
                        <div
                            style={{
                                marginTop: 8,
                                color: 'rgba(0, 0, 0, 0.45)'
                            }}
                        >
                            Hỗ trợ: .srt, .vtt, .ass (tối đa 2MB)
                        </div>
                    </Upload>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item name="sUrl" label="Đường dẫn phụ đề">
                    <Input placeholder="Nhập url hoặc tải lên để lấy url" />
                </Form.Item>
                <Form.Item name="sDrm" label="DRM">
                    <Input.TextArea placeholder="Thông tin DRM (nếu có)" />
                </Form.Item>
                <Form.Item name="sRendition" label="Thông số kỹ thuật">
                    <Input.TextArea placeholder="Thông số kỹ thuật (nếu có)" />
                </Form.Item>
            </Col>
        </Row>
    )
}

export default EpisodeSubtitleTab
