import { Button, Flex, Form, Input, message, Modal, Tooltip, Typography, Upload } from 'antd'
import { useMovieContext } from '../../../../context/management/movieContext'
import { FORM_KEYS } from '../../../../constants/formKeys'
import { useMemo, useState } from 'react'
import { useMutation } from '@apollo/client'
import { CREATE_LIST_MOVIE } from '../../../../api/graphql/movie'
import dayjs from 'dayjs'
import { debounce } from 'lodash'
import { extractJsonArray } from '../../../../utils/jsonUtils'
import { ClearOutlined, CloudUploadOutlined } from '@ant-design/icons'

const { TextArea } = Input
const { Text } = Typography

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
    const [isJsonValid, setIsJsonValid] = useState(false)

    const delayFn = debounce((values) => {
        const parsed = JSON.parse(values)
        if (!Array.isArray(parsed)) return
        if (parsed.length === 0) return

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
            nfFileId: Number(movie?.nf_file_id),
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
            setIsJsonValid(true)
            return Promise.resolve()
        } catch {
            setIsJsonValid(false)
            return Promise.reject(new Error('❌ JSON không hợp lệ'))
        }
    }

    const onUploadJson = (file) => {
        const reader = new FileReader()

        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result)

                // Kiểm tra định dạng (array hoặc object)
                const list = Array.isArray(json) ? json : [json]
                form.setFieldsValue({
                    jsonData: JSON.stringify(list, null, 2)
                })
                setIsJsonValid(true)
                message.success(`Đọc file thành công (${list.length} records)`)
            } catch (err) {
                setIsJsonValid(false)
                message.error('File JSON không hợp lệ!')
            }
        }
        reader.readAsText(file)

        // return false để ngăn antd upload lên server
        return false
    }

    const onSubmitJson = () => {
        form.validateFields()
            .then((value) => {
                const { jsonData } = value
                delayFn(jsonData)
            })
            .catch((err) => {
                message.error(err)
            })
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
                        disabled={!isJsonValid}
                    >
                        Đồng ý
                    </Button>
                    <Button onClick={onCancel}>Hủy</Button>
                </Flex>
            </Flex>
        )
    }

    const uploadProps = {
        name: 'json',
        accept: '.json',
        showUploadList: false,
        beforeUpload: onUploadJson
    }

    const title = () => {
        return (
            <Flex justify={'space-between'}>
                <Text className={'text-lg'}>Thêm phim bằng JSON</Text>
                <Upload {...uploadProps}>
                    <Tooltip title={'Upload JSON file'} placement={'bottom'}>
                        <Button icon={<CloudUploadOutlined />} />
                    </Tooltip>
                </Upload>
            </Flex>
        )
    }

    return (
        <Modal title={title()} open={openModal} footer={footer}>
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
