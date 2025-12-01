import {
    Button,
    Flex,
    Form,
    Input,
    message,
    Modal,
    Tooltip,
    Typography,
    Upload
} from 'antd'
import { FORM_KEYS } from '../../../constants/formKeys'
import { useMemo, useState } from 'react'
import { debounce } from 'lodash'
import { ClearOutlined, CloudUploadOutlined } from '@ant-design/icons'
import PropTypes from 'prop-types'

const { TextArea } = Input
const { Text } = Typography

const JsonAddModal = ({ formMode, onFinish, onCancel, jsonArray = true }) => {
    const [form] = Form.useForm()
    const openModal = useMemo(
        () => [FORM_KEYS.JSON].includes(formMode),
        [formMode]
    )
    const [isJsonValid, setIsJsonValid] = useState(false)

    const delayFn = debounce((values) => {
        if (!values) return
        const parsed = JSON.parse(values)
        if (jsonArray && !Array.isArray(parsed)) return
        if (parsed.length === 0) return

        if (onFinish) {
            onFinish(parsed)
        }
    })

    const validateJson = (_, value) => {
        if (!value) return Promise.resolve()
        try {
            JSON.parse(value)
            setIsJsonValid(true)
            return Promise.resolve()
        } catch {
            setIsJsonValid(false)
            return Promise.reject(new Error('❌ JSON không hợp lệ'))
        }
    }

    const onUploadJson = (file) => {
        const reader = new FileReader()

        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result)

                // Kiểm tra định dạng (array hoặc object)
                const list = Array.isArray(json) ? json : [json]
                form.setFieldsValue({
                    jsonData: JSON.stringify(list, null, 2)
                })
                setIsJsonValid(true)
                message.success(`Đọc file thành công (${list.length} records)`)
            } catch (err) {
                setIsJsonValid(false)
                message.error('File JSON không hợp lệ!')
            }
        }
        reader.readAsText(file)

        // return false để ngăn antd upload lên server
        return false
    }

    const onSubmitJson = () => {
        form.validateFields()
            .then((value) => {
                const { jsonData } = value
                delayFn(jsonData)
            })
            .catch((err) => {
                message.error(err)
            })
    }

    const onClear = () => {
        form.resetFields()
    }

    const footer = () => {
        return (
            <Flex justify={'space-between'}>
                <Button icon={<ClearOutlined />} onClick={onClear}>
                    Xóa
                </Button>
                <Flex justify={'flex-end'} gap={8}>
                    <Button
                        type={'primary'}
                        onClick={onSubmitJson}
                        disabled={!isJsonValid}
                    >
                        Đồng ý
                    </Button>
                    <Button onClick={onCancel}>Hủy</Button>
                </Flex>
            </Flex>
        )
    }

    const uploadProps = {
        name: 'json',
        accept: '.json',
        showUploadList: false,
        beforeUpload: onUploadJson
    }

    const title = () => {
        return (
            <Flex justify={'space-between'}>
                <Text className={'text-lg'}>Thêm bằng JSON</Text>
                <Upload {...uploadProps}>
                    <Tooltip title={'Upload JSON file'} placement={'bottom'}>
                        <Button icon={<CloudUploadOutlined />} />
                    </Tooltip>
                </Upload>
            </Flex>
        )
    }

    return (
        <Modal title={title()} open={openModal} footer={footer}>
            <Form
                form={form}
                layout="vertical"
                style={{ maxWidth: 600, margin: '0 auto' }}
            >
                <Form.Item
                    label="Dữ liệu JSON"
                    name="jsonData"
                    rules={[{ validator: validateJson }]}
                >
                    <TextArea
                        rows={10}
                        placeholder='[{"name": "Avengers", "year": 2012, ...},{"name": "Avengers 2", "year": 2018, ...}]'
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

JsonAddModal.propTypes = {
    formMode: PropTypes.string,
    onFinish: PropTypes.func,
    onCancel: PropTypes.func
}

export default JsonAddModal
