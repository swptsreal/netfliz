export const mapper = (data) => {
    if (!data) return []

    return data.map((item) => {
        return {
            ...item,
            genre: item.genre.join(', ')
        }
    })
}
