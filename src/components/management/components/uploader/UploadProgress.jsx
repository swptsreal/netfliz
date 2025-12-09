import React, { useEffect, useRef, useState } from 'react'
import QualityProgressBar from './QualityProgressBar'
import { getLocalJwtToken } from '../../../../utils/authUtils'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import { BASE_ENCODER } from '../../../../config/Url'
import { Collapse, Progress, Tag } from 'antd'
import { CloseOutlined, LoadingOutlined, MehOutlined, SmileOutlined } from '@ant-design/icons'

const UploadProgress = ({ objectId, uploading, onComplete, onError }) => {
    const [progress, setProgress] = useState(null)
    const [connected, setConnected] = useState(false)
    const clientRef = useRef(null)

    const twoColors = {
        '0%': '#108ee9',
        '100%': '#87d068'
    }

    useEffect(() => {
        if (!objectId || !uploading) return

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
    }, [objectId, uploading])

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'text-green-500'
            case 'FAILED':
                return 'text-red-500'
            case 'ENCODING':
                return 'text-blue-500'
            case 'UPLOADING':
                return 'text-purple-500'
            default:
                return 'text-yellow-500'
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'COMPLETED':
                return '✓'
            case 'FAILED':
                return '✗'
            case 'ENCODING':
                return '⚙️'
            case 'UPLOADING':
                return '☁️'
            case 'ANALYZING':
                return '🔍'
            case 'CLEANING_OLD_FILES':
                return '🗑️'
            default:
                return '⏳'
        }
    }

    const connecting = () => {
        return (
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500"></div>
                    <div>
                        <p className="text-white font-semibold">
                            Initializing...
                        </p>
                        <p className="text-gray-400 text-sm">
                            Connecting to processing server
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    const totalProgress = () => {
        return (
            <>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">
                            {getStatusIcon(progress?.status)}
                        </span>
                        <div>
                            <h3 className="text-lg font-bold text-white">
                                {progress?.currentStage}
                            </h3>
                            <p className="text-sm text-gray-400">
                                {progress?.message}
                            </p>
                        </div>
                    </div>
                    <div
                        className={`text-2xl font-bold ${getStatusColor(progress?.status)}`}
                    >
                        {progress?.overallProgress}%
                    </div>
                </div>

                {/* Overall Progress Bar */}
                <div className="relative">
                    <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ease-out"
                            style={{
                                width: `${progress?.overallProgress}%`
                            }}
                        />
                    </div>
                </div>
            </>
        )
    }

    const videInfoNew = () => {
        return (
            progress?.analysis && (
                <div className="flex items-center justify-between">
                    <Tag color="blue">{progress?.analysis?.resolution}</Tag>
                    <Tag color="cyan">{progress?.analysis?.videoCodec}</Tag>
                    <Tag color="cyan">
                        {progress?.analysis?.audioCodec || 'AAC'}
                    </Tag>
                    <Tag color="purple">
                        {progress?.analysis?.frameRate?.toFixed(0)} FPS
                    </Tag>
                    <Tag color="magenta">
                        {progress?.analysis?.fileSizeFormatted}
                    </Tag>
                </div>
            )
        )
    }

    const videoQualities = () => {
        return (
            progress?.qualities?.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-white font-semibold text-sm">
                        Quality Encoding Progress:
                    </h4>
                    {progress?.qualities.map((quality, index) => (
                        <QualityProgressBar key={index} quality={quality} />
                    ))}
                </div>
            )
        )
    }

    const connectStatus = () => {
        return (
            <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Job ID: {progress?.jobId || objectId}</span>
                <div className="flex items-center gap-2">
                    <span
                        className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
                    />
                    <span>{connected ? 'Connected' : 'Disconnected'}</span>
                </div>
            </div>
        )
    }

    const uploadProgress = () => {
        return (
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 space-y-4">
                {/* Header */}
                {/*{totalProgress()}*/}

                {/* Video Analysis Info */}
                {/*{videoInfo()}*/}
                {videInfoNew()}
                {/* Quality Progress */}
                {videoQualities()}

                {/* Connection Status */}
                {connectStatus()}
            </div>
        )
    }

    const header = () => {
        if (progress) {
            return <p>Đang kết nối...</p>
        }

        return (
            <div className="flex flex-col">
                {progress?.status === 'FAILED' ? (
                    <div>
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
                    </div>
                ) : (
                    <>
                        <h3 className="text-lg font-bold">
                            {progress?.currentStage}
                        </h3>
                        <p className="text-sm text-gray-400">
                            {progress?.message}
                        </p>
                        <Progress
                            type="line"
                            percent={progress?.overallProgress}
                            strokeColor={twoColors}
                        />
                    </>
                )}
                <div className="absolute">
                    <CloseOutlined />
                </div>
            </div>
        )
    }

    const expandIcon = (isActive) => {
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
                    <LoadingOutlined
                        style={{ fontSize: 40, color: '#ef4444' }}
                    />
                )
        }
    }

    return (
        <Collapse
            bordered={false}
            expandIcon={({ isActive }) => expandIcon(isActive)}
            className="upload-progress-collapse"
        >
            <Collapse.Panel header={header()} key="1" className="border-none">
                {connecting()}
            </Collapse.Panel>
        </Collapse>
    )
}

export default UploadProgress
