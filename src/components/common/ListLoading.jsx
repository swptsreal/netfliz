import { Spin } from 'antd'
import Spinner from './Spinner'

const ListLoading = ({ loading, children }) => {
    return (
        <Spin spinning={loading} indicator={<Spinner />} size={'large'}>
            <div className="min-h-[300px]">{children}</div>
        </Spin>
    )
}

export default ListLoading
