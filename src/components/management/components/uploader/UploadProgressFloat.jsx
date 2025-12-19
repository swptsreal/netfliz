import React, { useEffect, useState } from 'react'
import { Badge, Button, Drawer, List, Typography } from 'antd'
import { CloudSyncOutlined, MehOutlined } from '@ant-design/icons'
import UploadProgress from './UploadProgress'
import PropTypes from 'prop-types'

const { Text } = Typography

const UploadProgressFloat = ({ movies = [], onComplete, onError, onClose }) => {
    const [open, setOpen] = useState(false)
    const [activeUploads, setActiveUploads] = useState([])

    // Update active uploads when objectIds change
    useEffect(() => {
        if (movies?.length > 0) {
            // Add new uploads that aren't already being tracked
            setActiveUploads((prevUploads) => {
                const newUploads = movies
                    ?.filter(
                        (movie) =>
                            !prevUploads.some(
                                (upload) => upload.episodeId === movie.episodeId
                            )
                    )
                    .map((movie) => ({
                        ...movie,
                        status: 'uploading',
                        progress: 0
                    }))
                return [...prevUploads, ...newUploads]
            })
        }
    }, [movies])

    const handleComplete = (id) => {
        setActiveUploads((prev) =>
            prev.map((upload) =>
                upload.episodeId === id
                    ? { ...upload, status: 'completed' }
                    : upload
            )
        )
        onComplete?.(id)
    }

    const handleError = (id, error) => {
        setActiveUploads((prev) =>
            prev.map((upload) =>
                upload.episodeId === id
                    ? { ...upload, status: 'error', error }
                    : upload
            )
        )
        onError?.(id, error)
    }

    const toggleDrawer = () => {
        setOpen(!open)
    }

    // Filter out completed uploads after 5 seconds
    useEffect(() => {
        if (
            !open &&
            activeUploads.some((upload) => upload.status === 'completed')
        ) {
            const timer = setTimeout(() => {
                setActiveUploads((prev) =>
                    prev.filter((upload) => upload.status !== 'completed')
                )
            }, 5000)
            return () => clearTimeout(timer)
        }
    }, [open, activeUploads])

    const uploadCount = activeUploads.filter(
        (u) => u.status !== 'completed'
    ).length
    const hasActiveUploads = uploadCount > 0
    const hasErrors = activeUploads.some((u) => u.status === 'error')

    const renderIcon = () => {
        if (hasErrors) {
            return <MehOutlined style={{ fontSize: 32 }} />
        }

        return <CloudSyncOutlined style={{ fontSize: 32 }} />
    }

    const renderTitle = () => {
        return (
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                }}
            >
                <span>Upload Progress</span>
                <Badge
                    count={uploadCount}
                    style={{
                        marginLeft: 8
                    }}
                />
            </div>
        )
    }

    return (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1000 }}>
            <Badge
                count={uploadCount}
                style={{
                    boxShadow: '0 0 0 1px #fff',
                    visibility: hasActiveUploads ? 'visible' : 'hidden'
                }}
            >
                <Button
                    type="primary"
                    icon={renderIcon()}
                    onClick={toggleDrawer}
                    style={{
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                    }}
                />
            </Badge>

            <Drawer
                title={renderTitle()}
                placement="right"
                onClose={toggleDrawer}
                open={open}
                width={400}
                bodyStyle={{ padding: 0 }}
                headerStyle={{ padding: '16px 24px' }}
            >
                <List
                    dataSource={activeUploads}
                    renderItem={(upload) => (
                        <List.Item
                            key={upload.episodeId}
                            style={{
                                padding: '12px 16px',
                                borderBottom: '1px solid #f0f0f0',
                                backgroundColor:
                                    upload.status === 'error'
                                        ? '#fff1f0'
                                        : 'white'
                            }}
                        >
                            <List.Item.Meta
                                title={
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between'
                                        }}
                                    >
                                        <Text ellipsis>
                                            {upload.name} -{' '}
                                            {upload?.episodeName}
                                        </Text>
                                        {upload.status === 'error' && (
                                            <Text type="danger">Error</Text>
                                        )}
                                    </div>
                                }
                                description={
                                    <div style={{ marginTop: 8 }}>
                                        <UploadProgress
                                            objectId={upload.episodeId}
                                            onComplete={() =>
                                                handleComplete(upload.episodeId)
                                            }
                                            onError={(error) =>
                                                handleError(
                                                    upload.episodeId,
                                                    error
                                                )
                                            }
                                        />
                                    </div>
                                }
                            />
                        </List.Item>
                    )}
                />
            </Drawer>
        </div>
    )
}

UploadProgressFloat.propTypes = {
    objectIds: PropTypes.arrayOf(PropTypes.string),
    onComplete: PropTypes.func,
    onError: PropTypes.func,
    onClose: PropTypes.func
}

export default UploadProgressFloat
