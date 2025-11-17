import { Card, Flex, Layout, Pagination } from 'antd'
import { useBrowseSearchContext } from '../../../context/browseSearchContext'
import { useEffect, useState } from 'react'
import defaultCard from '../../../assets/img/witcher.jpg'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import ListLoading from '../../common/ListLoading'
import BrowseSearchFilter from './filter'
import { useBrowseContext } from '../../../context/browseContext'

const BrowseSearchContent = () => {
    const { movieMetadata } = useBrowseContext()
    const { dataMovies, loadingMovies } = useBrowseSearchContext()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [dataSource, setDataSource] = useState([])

    useEffect(() => {
        if (dataMovies) {
            setDataSource(dataMovies?.items)
        }
    }, [dataMovies])

    const onChange = (page, pageSize) => {
        searchParams.delete('page')
        searchParams.delete('pageSize')
        searchParams.append('page', page)
        searchParams.append('pageSize', pageSize)

        navigate(`?${searchParams.toString()}`, { replace: true })
    }

    const cover = (movie) => {
        return (
            <div className="relative aspect-[2/3] w-full bg-gray-100 overflow-hidden rounded-lg">
                <img
                    draggable={false}
                    alt={movie?.title}
                    src={movie?.poster || defaultCard}
                    className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-1/2 px-2 py-1 bg-[#333] text-white -translate-x-1/2 rounded-t-md">
                    {movie?.rated}
                </div>
            </div>
        )
    }

    const title = (movie) => {
        return (
            <Flex justify={'center'} alignItems={'center'} className="p-2 ">
                <Link to={''} className="text-white" title={movie?.title}>
                    {movie?.title}
                </Link>
            </Flex>
        )
    }

    return (
        <Layout.Content className={'browse-search-wrapper'}>
            <BrowseSearchFilter filter={movieMetadata} />
            <ListLoading loading={loadingMovies}>
                <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(200px,1fr))] p-6">
                    {dataSource?.map((movie, i) => (
                        <Link key={i} to={`/movie/${i}`} title={movie?.title}>
                            <Card
                                key={i}
                                bordered={false}
                                hoverable
                                cover={cover(movie)}
                                className={'card'}
                            >
                                {title(movie)}
                            </Card>
                        </Link>
                    ))}
                </div>
            </ListLoading>
            <div className={'flex justify-center my-8'}>
                <Pagination
                    showQuickJumper
                    showSizeChanger={false}
                    total={dataMovies?.total}
                    current={searchParams.get('page') || 1}
                    pageSize={searchParams.get('pageSize') || 32}
                    onChange={onChange}
                    rootClassName={'p-4 rounded-lg bg-[#313131] text-white'}
                />
            </div>
        </Layout.Content>
    )
}

export default BrowseSearchContent
