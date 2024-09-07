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
            metascore
            imdbRating
            imdbVotes
            type
            response
            images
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
                metascore
                imdbRating
                imdbVotes
                type
                response
                images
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
            metascore
            imdbRating
            imdbVotes
            type
            response
            images
        }
    }
`

export const UPDATE_MOVIE = gql`
    mutation UpdateMovie($movieId: ID!, $movie: MovieInput!) {
        updateMovie(movieId: $movieId, movie: $movie)
    }
`
