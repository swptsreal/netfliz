import React, { useState } from 'react'
import { Button, Form, Input } from 'antd'
import { useDispatch } from 'react-redux'
import { loginStart } from '../../redux/actions/login/actions'

const TempLogin = () => {
    const dispatch = useDispatch()
    const [form] = Form.useForm()
    const [rememberMe, setRememberMe] = useState(true)

    const onFinish = (values) => {
        dispatch(
            loginStart({
                email: values.email,
                password: values.password,
                rememberMe
            })
        )
    }

    return (
        <div className="w-screen h-screen flex flex-col items-center justify-center">
            <p className="text-2xl font-bold mb-6">
                Trang đăng nhập sẽ được cập nhật sau!
            </p>
            <Form form={form} onFinish={onFinish}>
                <Form.Item
                    label="Email"
                    name="email"
                    rules={[
                        {
                            required: true
                        }
                    ]}
                    labelCol={{ span: 8 }}
                >
                    <Input />
                </Form.Item>
                <Form.Item
                    label="Mật khẩu"
                    name="password"
                    rules={[
                        {
                            required: true
                        }
                    ]}
                    labelCol={{ span: 8 }}
                >
                    <Input.Password />
                </Form.Item>
                <Form.Item className="flex justify-end">
                    <Button type="primary" htmlType="submit">
                        Login
                    </Button>
                </Form.Item>
            </Form>
        </div>
    )
}

export default TempLogin
