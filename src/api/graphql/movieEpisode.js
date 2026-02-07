import { gql } from '@apollo/client'

export const GET_MOVIE_EPISODES = gql`
    query GetMovieEpisodes($movieId: ID!, $page: Int, $pageSize: Int) {
        getMovieEpisodes(movieId: $movieId, page: $page, pageSize: $pageSize) {
            page
            pageSize
            total
            totalPages
            items {
                id
                name
                description
                runtime
                metadata
                episodeNumber
                episodeOrder
                assets {
                    id
                    fileId
                    name
                    format
                    url
                    assetType
                    drm
                    renditions
                }
                posters {
                    id
                    fileId
                    name
                    format
                    type
                    url
                }
            }
        }
    }
`

export const SUGGEST_EPISODE_NUMBER = gql`
    query SuggestEpisodeNumber($movieId: ID!) {
        suggestEpisodeNumber(movieId: $movieId) {
            episodeNumber
            episodeOrder
        }
    }
`

export const UPDATE_MOVIE_EPISODE = gql`
    mutation UpdateMovieEpisode(
        $movieId: ID!
        $movieEpisode: MovieEpisodeInput!
    ) {
        updateMovieEpisode(movieId: $movieId, movieEpisode: $movieEpisode) {
            id
            name
            description
            runtime
            metadata
            episodeNumber
            episodeOrder
            assets {
                id
                name
                format
                url
                assetType
                drm
                renditions
            }
        }
    }
`
