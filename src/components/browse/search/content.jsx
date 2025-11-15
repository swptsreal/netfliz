import { Card, Flex, Layout, Pagination } from 'antd'
import { useBrowseSearchContext } from '../../../context/browseSearchContext'
import { useEffect, useState } from 'react'
import defaultCard from '../../../assets/img/witcher.jpg'
import { Link } from 'react-router-dom'
import { debounce } from 'lodash'
import ListLoading from '../../common/ListLoading'

const BrowseSearchContent = () => {
    const { dataMovies, loadingMovies, fetchDataMovies } =
        useBrowseSearchContext()
    const [dataSource, setDataSource] = useState([])
    const [loading, setLoading] = useState(false)
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 32,
        defaultCurrent: 1,
        total: 0
    })

    useEffect(() => {
        if (dataMovies) {
            setDataSource(dataMovies?.items)
            setPagination({
                current: dataMovies?.page,
                pageSize: dataMovies?.pageSize,
                total: dataMovies?.total
            })
        }
    }, [dataMovies])

    useEffect(() => {
        if (pagination.current) {
            fetchData()
        }
    }, [pagination.current])

    const fetchData = debounce(() => {
        setLoading(true)
        fetchDataMovies({
            request: {
                page: pagination.current,
                pageSize: pagination.pageSize
            }
        }).then(() => {
            setLoading(false)
        })
    }, 300)

    const onChange = (page, pageSize) => {
        setPagination({
            ...pagination,
            current: page,
            pageSize: pageSize
        })
    }

    console.log('dataSource', dataSource)
    console.log('pagination', pagination)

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
            <ListLoading loading={loadingMovies || loading}>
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
                    defaultCurrent={pagination?.defaultCurrent}
                    showSizeChanger={false}
                    total={pagination?.total}
                    pageSize={pagination?.pageSize}
                    onChange={onChange}
                    rootClassName={'p-4 rounded-lg bg-[#313131] text-white'}
                />
            </div>
        </Layout.Content>
    )
}

export default BrowseSearchContent
