import { Netfliz_file } from '../../custom/axios/file'

export const uploadFile = (formData) => {
    return Netfliz_file.post('/upload', formData)
        .then((res) => {
            return res.data
        })
        .catch((err) => {
            console.error(err)
        })
}
