import { Button, Col, Flex, Row } from 'antd'
import PropTypes from 'prop-types'
import { useNavigate, useSearchParams } from 'react-router-dom'

const BrowseSearchFilter = ({ filter }) => {
    const [searchParams] = useSearchParams()
    const params = Object.fromEntries(searchParams.entries())
    const navigate = useNavigate()

    const columns = [
        { key: 'Thể loại', value: 'genres', multiple: true },
        { key: 'Quốc gia', value: 'countries', multiple: true },
        { key: 'Ngôn ngữ', value: 'languages', multiple: true },
        { key: 'Xếp loại', value: 'rated', multiple: false },
        { key: 'Loại phim', value: 'type', multiple: false },
        { key: 'Năm', value: 'year', multiple: false }
    ]

    const onSelect = (type, slug, multiple) => {
        if (type?.includes('all-')) {
            searchParams.delete(type?.split('-')[1])
            return
        }
        const old = searchParams.get(type)?.split(',') || []
        searchParams.delete(type)

        if (multiple) {
            if (old.includes(slug)) {
                old.splice(old.indexOf(slug), 1)
            } else {
                old.push(slug)
            }
            searchParams.append(type, old.join(','))
        } else {
            searchParams.append(type, slug)
        }

        console.log(searchParams.toString())
    }

    console.log(params)

    const onFilter = () => {
        navigate(`?${searchParams.toString()}`, { replace: true })
    }

    const onClear = () => {
        searchParams.delete('genres')
        searchParams.delete('countries')
        searchParams.delete('languages')
        searchParams.delete('rated')
        searchParams.delete('type')
        searchParams.delete('year')

        navigate(`?${searchParams.toString()}`, { replace: true })
    }

    const mapValue = (type, item, multiple) => {
        const old = params[type]?.split(',') || []
        const isSelected = old.includes(item?.slug) || type.includes('all-')

        return (
            <div
                className={`px-2 py-1 rounded-md border cursor-pointer 
                    ${isSelected ? 'text-[#ef4444] border-[#fff3]' : 'border-transparent'}
                    hover:text-[#ef4444]`}
                key={item?.value}
                onClick={() => onSelect(type, item?.slug, multiple)}
            >
                {item?.description}
            </div>
        )
    }

    return (
        <Flex gap={16} vertical className="p-4">
            {' '}
            {columns.map((column) => (
                <Row key={column.value} gutter={[16, 16]}>
                    <Col span={2}>{column.key}</Col>
                    <Col span={22}>
                        <Flex gap={8} wrap={'wrap'} justify={'flex-start'}>
                            {mapValue(`all-${column.value}`, {
                                value: 'all',
                                description: 'Tất cả',
                                slug: `all-${column.value}`
                            })}
                            {filter[column.value]?.map((item) => {
                                return mapValue(
                                    column.value,
                                    item,
                                    column.multiple
                                )
                            })}
                        </Flex>
                    </Col>
                </Row>
            ))}
            <Row gutter={[16, 16]}>
                <Col span={2}></Col>
                <Col span={22}>
                    <Flex gap={16} justify={'flex-start'}>
                        <Button type={'primary'} onClick={onFilter}>
                            Lọc
                        </Button>
                        <Button type={'default'} onClick={onClear}>
                            Xóa
                        </Button>
                    </Flex>
                </Col>
            </Row>
        </Flex>
    )
}

BrowseSearchFilter.propTypes = {
    filter: PropTypes.object
}

BrowseSearchFilter.defaultProps = {
    filter: {
        genres: [],
        countries: [],
        languages: [],
        rated: '',
        type: '',
        year: 2010
    }
}

export default BrowseSearchFilter
