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
    'Sci-Fi': 'geekblue',
    Thriller: 'volcano',
    Action: 'red',
    Adventure: 'cyan',
    Superhero: 'gold',
    Crime: 'magenta',
    Drama: 'blue',
    Fantasy: 'purple',
    Spy: 'orange',
    Romance: 'pink',
    Musical: 'lime',
    Biography: 'green',
    Music: 'processing',
    History: 'brown',
    'Dark Comedy': 'violet',
    Samurai: 'red-inverse',
    Historical: 'gold-inverse',
    Horror: 'black',
    'Martial Arts': 'cyan-inverse',
    Family: 'green-inverse',
    Comedy: 'yellow',
    War: 'volcano-inverse',
    Cyberpunk: 'purple-inverse',
    Youth: 'lime-inverse',
    'Slice of Life': 'teal',
    Psychological: 'geekblue-inverse',
    Science: 'blue-inverse',
    Friendship: 'orange-inverse',
    Animation: 'cyan'
}

export const renderGenreTag = (value) => {
    const color = genreColors[value] || 'default'
    return <Tag color={color}>{value}</Tag>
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
