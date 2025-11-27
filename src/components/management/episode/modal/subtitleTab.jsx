import { Button, Col, Form, Input, Row, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'

const EpisodeSubtitleTab = ({ form, subtitleFiles, setSubtitleFiles }) => {
    return (
        <Row gutter={[16, 16]}>
            <Col span={12}>
                <Form.Item name="subtitles" label="">
                    <Upload accept="image/*" defaultFileList={subtitleFiles}>
                        <Button type="primary" icon={<UploadOutlined />}>
                            Upload
                        </Button>
                    </Upload>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item name="sUrl" label="Url">
                    <Input placeHolder="Nhập url hoặc tải lên để lấy url" />
                </Form.Item>
                <Form.Item name="sDrm" label="DRM">
                    <Input.TextArea />
                </Form.Item>
                <Form.Item name="sRendition" label="Rendition">
                    <Input.TextArea />
                </Form.Item>
            </Col>
        </Row>
    )
}

export default EpisodeSubtitleTab
