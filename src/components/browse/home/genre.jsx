import { Col, Dropdown, Row } from 'antd'
import React from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

const GenreDropdown = ({ genres }) => {
    const popup = () => {
        return (
            <div className="genre-dropdown-container">
                <Row gutter={[16, 16]}>
                    {[...Array(3)].map((_, i) => (
                        <Col key={i}>
                            {genres
                                .slice(i * 10, (i + 1) * 10)
                                .map((genre, i) => (
                                    <Row className="item" key={i}>
                                        <Link
                                            to={`search?genres=${genre?.slug}`}
                                        >
                                            {genre?.description}
                                        </Link>
                                    </Row>
                                ))}
                        </Col>
                    ))}
                </Row>
            </div>
        )
    }

    return (
        <Dropdown dropdownRender={popup} trigger={['click']}>
            <span className={'nav-item'}>Thể loại</span>
        </Dropdown>
    )
}

GenreDropdown.propTypes = {
    genres: PropTypes.array.isRequired
}

GenreDropdown.defaultProps = {
    genres: []
}

export default GenreDropdown
