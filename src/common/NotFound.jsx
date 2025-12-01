import React from 'react'
import { Button, Result } from 'antd'

const NotFound = () => {
    const onClick = () => {
        window.location.href = '/'
    }

    return (
        <Result
            status="404"
            title="404"
            subTitle="Sorry, the page you visited does not exist."
            extra={
                <Button type="primary" onClick={onClick}>
                    Back Home
                </Button>
            }
        />
    )
}

export default NotFound
