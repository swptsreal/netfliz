import { gql } from '@apollo/client'

export const GET_MOVIES = gql`
    query GetAllMovies(
        $page: Int
        $pageSize: Int
        $sort: String
        $filter: String
    ) {
        getAllMovie(
            page: $page
            pageSize: $pageSize
            sort: $sort
            filter: $filter
        ) {
            page
            pageSize
            total
            totalPages
            items {
                id
                title
                year
                trailer
                rated
                released
                runtime
                genre
                director
                writer
                actors
                plot
                languages
                country
                awards
                poster
                nfFileId
                metaScore
                imdbRating
                imdbVotes
                type
                response
                images {
                    id
                    type
                    url
                }
            }
        }
    }
`

export const GET_MOVIE_BY_CATEGORY = gql`
    query GetMovieByCategory {
        getMovieByCategory {
            category
            movies {
                id
                title
                year
                trailer
                rated
                released
                runtime
                genre
                director
                writer
                actors
                plot
                languages
                country
                awards
                poster
                nfFileId
                metaScore
                imdbRating
                imdbVotes
                type
                response
                images
            }
        }
    }
`

export const GET_MOVIES_BY_GENRES = gql`
    query GetMoviesByGenres($request: MovieByGenreRequest!) {
        getMoviesByGenres(request: $request) {
            genre
            movies {
                id
                title
                year
                trailer
                rated
                released
                runtime
                genre
                director
                writer
                actors
                plot
                languages
                country
                awards
                poster
                nfFileId
                metaScore
                imdbRating
                imdbVotes
                type
                response
                images {
                    id
                    type
                    url
                }
                categories
            }
        }
    }
`

export const GET_MOVIES_BY_FILTER = gql`
    query GetMoviesByFilter($request: MovieFilterRequest!) {
        getMoviesByFilter(request: $request) {
            page
            pageSize
            total
            totalPages
            items {
                id
                title
                year
                trailer
                rated
                released
                runtime
                genre
                director
                writer
                actors
                plot
                languages
                country
                awards
                poster
                nfFileId
                metaScore
                imdbRating
                imdbVotes
                type
                response
                categories
                images {
                    id
                    type
                    url
                }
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
            }
        }
    }
`

export const GET_MOVIE_BY_ID = gql`
    query GetMovieById($id: ID!) {
        getMovieById(id: $id) {
            id
            title
            year
            trailer
            rated
            released
            runtime
            genre
            director
            writer
            actors
            plot
            languages
            country
            awards
            poster
            nfFileId
            metaScore
            imdbRating
            imdbVotes
            type
            response
            categories
            images {
                id
                type
                url
            }
        }
    }
`

export const CREATE_MOVIE = gql`
    mutation CreateMovie($movie: MovieInput!) {
        createMovie(movie: $movie) {
            id
            title
            year
            trailer
            rated
            released
            runtime
            genre
            director
            writer
            actors
            plot
            languages
            country
            awards
            poster
            metaScore
            imdbRating
            imdbVotes
            type
            response
            images {
                id
                type
                url
            }
            categories
        }
    }
`

export const CREATE_LIST_MOVIE = gql`
    mutation CreateListMovie($movies: [MovieInput!]!) {
        createListMovie(movies: $movies) {
            id
            title
            year
            trailer
            rated
            released
            runtime
            genre
            director
            writer
            actors
            plot
            languages
            country
            awards
            nfFileId
            metaScore
            imdbRating
            imdbVotes
            type
            response
            images
            categories
        }
    }
`

export const UPDATE_MOVIE = gql`
    mutation UpdateMovie($id: ID!, $movie: MovieInput!) {
        updateMovie(id: $id, movie: $movie)
    }
`

export const DELETE_MOVIE = gql`
    mutation DeleteMovie($id: ID!) {
        deleteMovie(id: $id)
    }
`
