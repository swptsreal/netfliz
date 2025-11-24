import React from 'react'
import { Button } from 'antd'
import { ArrowRightOutlined } from '@ant-design/icons'

const TempRoot = () => {
    return (
        <div className="w-screen h-screen flex flex-col items-center justify-center">
            <p className="text-2xl font-bold mb-6">
                Trang chủ sẽ có tại đây sau!
            </p>
            <Button
                type="primary"
                icon={<ArrowRightOutlined />}
                onClick={() => {
                    window.location.href = '/login'
                }}
            >
                Đến đăng nhập
            </Button>
        </div>
    )
}

export default TempRoot
