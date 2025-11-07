import { Button, Flex, Form, Input, message, Modal } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useMemo } from 'react'
import { useMutation } from '@apollo/client'
import { CREATE_LIST_MOVIE } from '../../../../api/graphql/movie'
import dayjs from 'dayjs'
import { debounce } from 'lodash'
import { extractJsonArray } from '../../../../utils/jsonUtils'
import { ClearOutlined } from '@ant-design/icons'

const { TextArea } = Input

const AddMovieJsonModal = () => {
    const [form] = Form.useForm()
    const { modalMode, openEditModal, changeEditModalState, refetchMovies } =
        useMovieContext()
    const openModal = useMemo(
        () => [FORM_KEYS.JSON].includes(modalMode) && openEditModal,
        [modalMode, openEditModal]
    )
    const [createListMovie, { loading: createLoading }] =
        useMutation(CREATE_LIST_MOVIE)

    const delayFn = debounce((values) => {
        const parsed = JSON.parse(values)
        if (!Array.isArray(parsed)) return
        const moviesList = parsed.map((movie) => ({
            title: movie?.title,
            genre: extractJsonArray(movie?.genre),
            rated: movie?.rated,
            runtime: movie?.runtime,
            director: movie?.director,
            writer: movie?.writer,
            actors: movie?.actors,
            plot: movie?.plot,
            languages: movie?.languages,
            country: movie?.country,
            awards: movie?.awards,
            type: movie?.type,
            trailer: movie?.trailer,
            images: movie?.images,
            year: Number(movie?.year),
            released: dayjs(movie?.released).format('YYYY-MM-DD'),
            posterId: Number(movie?.poster_id),
            metaScore: Number(movie?.meta_score),
            imdbVotes: Number(movie?.imdb_votes),
            imdbRating: movie?.imdb_rating,
            response: true
        }))

        createListMovie({
            variables: {
                movies: moviesList
            }
        }).then((r) => {
            changeEditModalState({})
            message.success('Movie created successfully').then((r) => r)
            refetchMovies()
        })
    })

    const onCancel = () => {
        changeEditModalState({})
    }

    const validateJson = (_, value) => {
        if (!value) return Promise.resolve()
        try {
            JSON.parse(value)
            return Promise.resolve()
        } catch {
            return Promise.reject(new Error('❌ JSON không hợp lệ'))
        }
    }

    const onSubmitJson = () => {
        form.submit()
        const { jsonData } = form.getFieldsValue()
        delayFn(jsonData)
    }

    const onClear = () => {
        form.resetFields()
    }

    const footer = () => {
        return (
            <Flex justify={'space-between'}>
                <Button icon={<ClearOutlined />} onClick={onClear}>
                    Xóa
                </Button>
                <Flex justify={'flex-end'} gap={8}>
                    <Button
                        type={'primary'}
                        onClick={onSubmitJson}
                        loading={createLoading}
                    >
                        Đồng ý
                    </Button>
                    <Button onClick={onCancel}>Hủy</Button>
                </Flex>
            </Flex>
        )
    }

    return (
        <Modal title={'Thêm phim bằng JSON'} open={openModal} footer={footer}>
            <Form
                form={form}
                layout="vertical"
                style={{ maxWidth: 600, margin: '0 auto' }}
            >
                <Form.Item
                    label="Dữ liệu JSON"
                    name="jsonData"
                    rules={[{ validator: validateJson }]}
                >
                    <TextArea
                        rows={10}
                        placeholder='[{"name": "Avengers", "year": 2012, ...},{"name": "Avengers 2", "year": 2018, ...}]'
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default AddMovieJsonModal
