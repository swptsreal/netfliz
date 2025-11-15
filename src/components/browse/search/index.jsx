import BrowseSearchContextProvider from '../../../context/browseSearchContext'
import BrowseSearchContent from './content'
import { ConfigProvider, theme } from 'antd'

const BrowseSearch = () => {
    return (
        <BrowseSearchContextProvider>
            <ConfigProvider
                theme={{
                    algorithm: theme.darkAlgorithm
                }}
            >
                <BrowseSearchContent />
            </ConfigProvider>
        </BrowseSearchContextProvider>
    )
}

export default BrowseSearch
