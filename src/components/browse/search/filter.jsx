import { Button, Col, Flex, Row } from 'antd'
import PropTypes from 'prop-types'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useEffect, useState } from 'react'

const BrowseSearchFilter = ({ filter }) => {
    const [searchParams, setSearchParams] = useSearchParams()
    const [activeFilters, setActiveFilters] = useState({})
    const navigate = useNavigate()

    useEffect(() => {
        const initialFilters = {}
        searchParams.forEach((value, key) => {
            initialFilters[key] = value
        })
        setActiveFilters(initialFilters)
    }, [])

    const columns = [
        { key: 'Thể loại', value: 'genres', multiple: true },
        { key: 'Quốc gia', value: 'countries', multiple: true },
        { key: 'Ngôn ngữ', value: 'languages', multiple: true },
        { key: 'Xếp loại', value: 'rated', multiple: false },
        { key: 'Loại phim', value: 'type', multiple: false },
        { key: 'Năm', value: 'year', multiple: false }
    ]

    const onSelect = (type, slug, multiple) => {
        setActiveFilters((prev) => {
            const newFilters = { ...prev }
            const typeKey = type.replace('all-', '')

            if (type.includes('all-')) {
                const { [typeKey]: _, ...rest } = newFilters
                return rest
            }

            if (multiple) {
                const currentValues = (
                    newFilters[type]?.split(',') || []
                ).filter(Boolean)
                const valueIndex = currentValues.indexOf(slug)

                if (valueIndex > -1) {
                    currentValues.splice(valueIndex, 1)
                } else {
                    currentValues.push(slug)
                }

                if (currentValues.length > 0) {
                    newFilters[type] = currentValues.join(',')
                } else {
                    delete newFilters[type]
                }
            } else {
                newFilters[type] = slug
            }

            return newFilters
        })
    }

    const onFilter = () => {
        // Chỉ cập nhật URL params khi nhấn nút Lọc
        const newParams = new URLSearchParams()
        Object.entries(activeFilters).forEach(([key, value]) => {
            newParams.set(key, value)
        })
        navigate(`?${newParams.toString()}`, { replace: true })
    }

    const onClear = () => {
        setActiveFilters({})
    }

    const mapValue = (type, item, multiple) => {
        const typeKey = type.replace('all-', '')
        const isSelected = type.includes('all-')
            ? !activeFilters[typeKey]
            : activeFilters[typeKey]?.split(',').includes(item?.slug)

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
