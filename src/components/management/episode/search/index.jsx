import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Flex, Select } from 'antd'
import { debounce } from 'lodash'
import { useQuery } from '@apollo/client'
import { GET_MOVIES_BY_FILTER } from '../../../../api/graphql/movie'
import { SearchOutlined } from '@ant-design/icons'
import { MOVIE_KEYS } from '../../../../constants/movieKeys'

const MovieSearch = ({
    debounceTimeout = 300,
    movieType = MOVIE_KEYS.TYPE.MOVIE,
    ...props
}) => {
    const { data: dataMovies, refetch: fetchDataMovies } = useQuery(
        GET_MOVIES_BY_FILTER,
        {
            variables: {
                request: {
                    title: null,
                    type: movieType,
                    page: 0,
                    pageSize: 20
                }
            }
        }
    )
    const [searchValue, setSearchValue] = useState('')
    const [fetching, setFetching] = useState(false)
    const [options, setOptions] = useState([])
    const fetchRef = useRef(0)

    useEffect(() => {
        if (dataMovies) {
            setOptions(
                dataMovies?.getMoviesByFilter?.items?.map((item) => {
                    return {
                        value: item.id,
                        label: item.title,
                        data: item
                    }
                })
            )
        }
    }, [dataMovies])

    const debounceFetcher = useMemo(() => {
        const loadOptions = (value) => {
            fetchRef.current += 1
            const fetchId = fetchRef.current
            setSearchValue(value)
            setFetching(true)
            fetchDataMovies({
                request: {
                    title: value,
                    type: movieType,
                    page: 0,
                    pageSize: 20
                }
            }).then((res) => {
                if (fetchId !== fetchRef.current) {
                    // for fetch callback order
                    return
                }
                setFetching(false)
            })
        }
        return debounce(loadOptions, debounceTimeout)
    }, [fetchDataMovies, debounceTimeout])

    const onSelectedChange = (value) => {
        const movieId = value?.value
        const selected = dataMovies?.getMoviesByFilter?.items?.find(
            (item) => item.id === movieId
        )
        if (props.onChange) {
            props.onChange(selected)
        }

        setSearchValue(value)
    }

    const optionRender = ({ data }) => {
        return (
            <div className="flex gap-2">
                <div className="w-[100px]">Image</div>
                <div>
                    <p>{data?.label}</p>
                    <span className="text-xs text-gray-500">
                        {data?.data?.rated} | {data?.data?.runtime}m |{' '}
                        {data?.data?.year}{' '}
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div className="mb-4">
            <Flex justify={'center'} gap={8}>
                <Select
                    showSearch
                    labelInValue
                    filterOption={false}
                    onSearch={debounceFetcher}
                    placeholder="Tìm kiếm phim"
                    value={searchValue}
                    className="w-[300px]"
                    notFoundContent={
                        fetching ? 'Loading...' : 'Không tìm thấy phim'
                    }
                    {...props}
                    onChange={onSelectedChange}
                    options={options}
                    loading={fetching}
                    optionRender={optionRender}
                />
                <Button
                    icon={<SearchOutlined />}
                    onClick={() => debounceFetcher(searchValue)}
                    loading={fetching}
                />
            </Flex>
        </div>
    )
}

export default MovieSearch
