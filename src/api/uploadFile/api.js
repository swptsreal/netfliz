import { Netfliz_file } from '../../custom/axios/file'

export async function uploadFile(formData) {
    const response = await Netfliz_file.post('/upload', formData)
        .then((res) => {
            return res.data
        })
        .catch((err) => {
            console.error(err)
        })

    return response?.data || {}
}
