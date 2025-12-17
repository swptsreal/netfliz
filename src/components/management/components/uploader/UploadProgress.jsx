import React, { useEffect, useRef, useState } from 'react'
import QualityProgressBar from './QualityProgressBar'
import { getLocalJwtToken } from '../../../../utils/authUtils'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import { BASE_ENCODER } from '../../../../config/Url'
import { ConfigProvider, Modal, Progress, Tag } from 'antd'
import {
    CloudSyncOutlined,
    MehOutlined,
    SmileOutlined
} from '@ant-design/icons'

const UploadProgress = ({ objectId, onComplete, onError }) => {
    const [progress, setProgress] = useState(null)
    const [openDetail, setOpenDetail] = useState(false)
    const [connected, setConnected] = useState(false)
    const clientRef = useRef(null)

    const twoColors = {
        '0%': '#108ee9',
        '100%': '#87d068'
    }

    useEffect(() => {
        if (!objectId) return

        // Create WebSocket connection
        const socket = new SockJS(`${BASE_ENCODER}/ws/video-processing`)
        const token = getLocalJwtToken()
        const stompClient = new Client({
            webSocketFactory: () => socket,
            debug: (str) => console.log('STOMP:', str),
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            connectHeaders: {
                Authorization: token
            }
        })

        stompClient.onConnect = () => {
            console.log('WebSocket connected')
            setConnected(true)

            // Subscribe to movie-specific progress updates
            stompClient.subscribe(
                `/topic/video-progress/${objectId}`,
                (message) => {
                    const progressData = JSON.parse(message.body)
                    console.log('Progress update:', progressData)
                    setProgress(progressData)

                    // Handle completion
                    if (progressData.status === 'COMPLETED') {
                        onComplete?.(progressData)
                    }

                    // Handle failure
                    if (progressData.status === 'FAILED') {
                        onError?.(progressData.errorMessage, progressData)
                    }
                }
            )
        }

        stompClient.onStompError = (frame) => {
            console.error('STOMP error:', frame)
            setConnected(false)
        }

        stompClient.activate()
        clientRef.current = stompClient

        return () => {
            if (clientRef.current) {
                clientRef.current.deactivate()
            }
        }
    }, [objectId])

    const renderProgress = () => {
        if (!connected) {
            return <p>Đang kết nối...</p>
        }

        return (
            <div
                onClick={handleOpenDetail}
                className="flex items-center w-full"
            >
                {renderIcon()}
                {progress?.status === 'FAILED' ? (
                    <>
                        <h4 className="text-red-400 font-semibold text-lg mb-2">
                            Error
                        </h4>
                        <p className="text-white text-sm mb-1">
                            {progress?.errorMessage}
                        </p>
                        {progress?.errorDetails && (
                            <p className="text-gray-400 text-xs">
                                {progress?.errorDetails}
                            </p>
                        )}
                    </>
                ) : (
                    <div className="ml-4 w-full">
                        <h3 className="text-lg font-bold">
                            {progress?.currentStage || 'Uploading'}
                        </h3>
                        <p className="text-sm text-gray-400">
                            {progress?.message || 'Uploading to b2'}
                        </p>
                        <Progress
                            type="line"
                            percent={progress?.overallProgress}
                            strokeColor={twoColors}
                        />
                    </div>
                )}
            </div>
        )
    }

    const renderIcon = () => {
        switch (progress?.status) {
            case 'FAILED':
                return (
                    <MehOutlined style={{ fontSize: 40, color: '#ef4444' }} />
                )

            case 'COMPLETED':
                return (
                    <SmileOutlined style={{ fontSize: 40, color: '#22c55d' }} />
                )
            default:
                return (
                    <CloudSyncOutlined
                        style={{ fontSize: 40, color: '#ef4444' }}
                    />
                )
        }
    }

    const handleOpenDetail = () => {
        if (progress) {
            setOpenDetail(true)
        }
    }

    return (
        <ConfigProvider
            theme={{
                components: {
                    Collapse: {}
                }
            }}
        >
            <div className="flex items-center w-[300px] cursor-pointer">
                {renderProgress()}
                <Modal
                    open={openDetail}
                    onCancel={() => setOpenDetail(false)}
                    footer={null}
                >
                    <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 space-y-4">
                        {progress?.analysis && (
                            <div className="flex items-center justify-between">
                                <Tag color="blue">
                                    {progress?.analysis?.resolution}
                                </Tag>
                                <Tag color="cyan">
                                    {progress?.analysis?.videoCodec}
                                </Tag>
                                <Tag color="cyan">
                                    {progress?.analysis?.audioCodec || 'AAC'}
                                </Tag>
                                <Tag color="purple">
                                    {progress?.analysis?.frameRate?.toFixed(0)}{' '}
                                    FPS
                                </Tag>
                                <Tag color="magenta">
                                    {progress?.analysis?.fileSizeFormatted}
                                </Tag>
                            </div>
                        )}
                        {progress?.qualities?.length > 0 && (
                            <div className="space-y-2">
                                <h4 className="text-white font-semibold text-sm">
                                    Quality Encoding Progress:
                                </h4>
                                {progress?.qualities.map((quality, index) => (
                                    <QualityProgressBar
                                        key={index}
                                        quality={quality}
                                    />
                                ))}
                            </div>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>Job ID: {progress?.jobId || objectId}</span>
                            <div className="flex items-center gap-2">
                                <span
                                    className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
                                />
                                <span>
                                    {connected ? 'Connected' : 'Disconnected'}
                                </span>
                            </div>
                        </div>
                    </div>
                </Modal>
            </div>
        </ConfigProvider>
    )
}

export default UploadProgress
