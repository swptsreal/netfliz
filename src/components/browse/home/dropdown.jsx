import { Col, Dropdown, Row } from 'antd'
import React from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { CaretDownOutlined } from '@ant-design/icons'

const HeaderDropdown = ({ title, metadata }) => {
    const popup = () => {
        return (
            <div className="genre-dropdown-container">
                <Row gutter={[16, 16]}>
                    {[...Array(3)].map((_, i) => (
                        <Col key={i}>
                            {metadata
                                .slice(i * 10, (i + 1) * 10)
                                .map((data, i) => (
                                    <Row className="item" key={i}>
                                        <Link
                                            to={`search?${data?.value}=${data?.slug}`}
                                        >
                                            {data?.description}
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
            <div className="flex gap-2">
                <span className={'nav-item'}>{title}</span>
                <CaretDownOutlined />
            </div>
        </Dropdown>
    )
}

HeaderDropdown.propTypes = {
    genres: PropTypes.array.isRequired
}

HeaderDropdown.defaultProps = {
    genres: []
}

export default HeaderDropdown
