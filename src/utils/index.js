import { Tag } from 'antd'

export const getMovieTagColor = (tag) => {
    switch (tag) {
        case 'Action':
            return '#f50'
        case 'Adventure':
            return '#2db7f5'
        case 'Comedy':
            return '#87d068'
        case 'Drama':
            return '#108ee9'
        case 'Fantasy':
            return '#3b5999'
        case 'Horror':
            return '#cd201f'
        case 'Mystery':
            return '#faad14'
        case 'Thriller':
            return '#c41d7f'
        case 'Crime':
            return '#722ed1'
        case 'Animation':
            return '#52c41a'
        case 'Family':
            return '#eb2f96'
        case 'Romance':
            return '#722ed1'
        case 'Sci-Fi':
            return '#2db7f5'
        case 'Biography':
            return '#fa541c'
        case 'History':
            return '#3b5999'
        default:
            return '#531dab'
    }
}

const genreColors = {
    'aci-Fi': 'geekblue',
    thriller: 'volcano',
    action: 'red',
    adventure: 'cyan',
    superhero: 'gold',
    crime: 'magenta',
    drama: 'blue',
    fantasy: 'purple',
    spy: 'orange',
    romance: 'pink',
    musical: 'lime',
    biography: 'green',
    music: 'processing',
    history: 'brown',
    'dark comedy': 'violet',
    samurai: 'red-inverse',
    historical: 'gold-inverse',
    horror: 'black',
    'martial arts': 'cyan-inverse',
    family: 'green-inverse',
    comedy: 'yellow',
    war: 'volcano-inverse',
    cyberpunk: 'purple-inverse',
    youth: 'lime-inverse',
    'slice of life': 'teal',
    psychological: 'geekblue-inverse',
    science: 'blue-inverse',
    friendship: 'orange-inverse',
    animation: 'cyan'
}

export const renderGenreTag = (value, genres) => {
    const color = genreColors[value] || 'default'
    const name = genres?.find((genre) => genre?.slug === value)?.description

    return <Tag color={color}>{name || value}</Tag>
}

export const getBase64 = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.readAsDataURL(file)
        reader.onload = () => resolve(reader.result)
        reader.onerror = (error) => reject(error)
    })

// Extract YouTube video ID from URL
export const getYoutubeId = (url) => {
    const regExp =
        /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/
    const match = url.match(regExp)
    return match && match[2].length === 11 ? match[2] : null
}

// Check if URL is from YouTube
export const isYoutubeUrl = (url) => {
    return url.match(/(youtube\.com|youtu\.be)/i)
}

export const getVideoMetadata = (file) => {
    return new Promise((resolve) => {
        const video = document.createElement('video')
        video.preload = 'metadata'

        video.onloadedmetadata = () => {
            const duration = video.duration
            const width = video.videoWidth
            const height = video.videoHeight
            const aspectRatio =
                width && height ? (width / height).toFixed(2) : 0

            resolve({
                duration,
                resolution: `${width}x${height}`,
                aspectRatio,
                mimeType: file.type || 'video/mp4',
                size: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
            })
            URL.revokeObjectURL(URL.createObjectURL(file))
        }

        video.onerror = () => {
            resolve({
                error: 'Could not load video metadata'
            })
        }

        video.src = URL.createObjectURL(file)
    })
}
