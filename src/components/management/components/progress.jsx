import React, { useEffect, useRef, useState } from 'react'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'
import { getLocalJwtToken } from '../../../utils/authUtils'

const VideoUploadProgress = ({ movieId, onComplete, onError }) => {
    const [progress, setProgress] = useState(null)
    const [connected, setConnected] = useState(false)
    const clientRef = useRef(null)

    useEffect(() => {
        if (!movieId) return

        // Create WebSocket connection
        const socket = new SockJS('http://localhost:8082/ws/video-processing')
        const token = getLocalJwtToken();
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
                `/topic/video-progress/${movieId}`,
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
    }, [movieId])

    if (!progress) {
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

    return (
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">
                        {getStatusIcon(progress.status)}
                    </span>
                    <div>
                        <h3 className="text-lg font-bold text-white">
                            {progress.currentStage}
                        </h3>
                        <p className="text-sm text-gray-400">
                            {progress.message}
                        </p>
                    </div>
                </div>
                <div
                    className={`text-2xl font-bold ${getStatusColor(progress.status)}`}
                >
                    {progress.overallProgress}%
                </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="relative">
                <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300 ease-out"
                        style={{ width: `${progress.overallProgress}%` }}
                    />
                </div>
            </div>

            {/* Video Analysis Info */}
            {progress.analysis && (
                <div className="bg-gray-800 rounded-lg p-4">
                    <h4 className="text-white font-semibold mb-3 text-sm">
                        📹 Source Video Info
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        <InfoCard
                            label="Resolution"
                            value={progress.analysis.resolution}
                        />
                        <InfoCard
                            label="Codec"
                            value={progress.analysis.codec}
                        />
                        <InfoCard
                            label="Bitrate"
                            value={`${progress.analysis.bitrate} kbps`}
                        />
                        <InfoCard
                            label="FPS"
                            value={progress.analysis.fps.toFixed(1)}
                        />
                        <InfoCard
                            label="Size"
                            value={`${progress.analysis.fileSizeMB} MB`}
                        />
                    </div>
                </div>
            )}

            {/* Quality Progress */}
            {progress.qualities && progress.qualities.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-white font-semibold text-sm">
                        Quality Encoding Progress:
                    </h4>
                    {progress.qualities.map((quality, index) => (
                        <QualityProgressBar key={index} quality={quality} />
                    ))}
                </div>
            )}

            {/* Error Display */}
            {progress.status === 'FAILED' && (
                <div className="bg-red-900 bg-opacity-30 border border-red-500 rounded-lg p-4">
                    <h4 className="text-red-400 font-semibold mb-2">
                        ❌ Error
                    </h4>
                    <p className="text-white text-sm mb-1">
                        {progress.errorMessage}
                    </p>
                    {progress.errorDetails && (
                        <p className="text-gray-400 text-xs">
                            {progress.errorDetails}
                        </p>
                    )}
                </div>
            )}

            {/* Success Message */}
            {progress.status === 'COMPLETED' && (
                <div className="bg-green-900 bg-opacity-30 border border-green-500 rounded-lg p-4">
                    <h4 className="text-green-400 font-semibold mb-2">
                        ✓ Success
                    </h4>
                    <p className="text-white text-sm">{progress.message}</p>
                </div>
            )}

            {/* Connection Status */}
            <div className="flex items-center justify-between text-xs text-gray-500">
                <span>Job ID: {progress.jobId || movieId}</span>
                <div className="flex items-center gap-2">
                    <span
                        className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
                    />
                    <span>{connected ? 'Connected' : 'Disconnected'}</span>
                </div>
            </div>
        </div>
    )
}

const InfoCard = ({ label, value }) => (
    <div className="bg-gray-700 rounded p-2">
        <div className="text-gray-400 text-xs mb-1">{label}</div>
        <div className="text-white font-mono text-sm font-semibold truncate">
            {value}
        </div>
    </div>
)

const QualityProgressBar = ({ quality }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-green-500'
            case 'FAILED':
                return 'bg-red-500'
            case 'ENCODING':
                return 'bg-blue-500'
            case 'UPLOADING':
                return 'bg-purple-500'
            default:
                return 'bg-gray-600'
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
            case 'PENDING':
                return '⏳'
            default:
                return '○'
        }
    }

    return (
        <div className="bg-gray-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-lg">
                        {getStatusIcon(quality.status)}
                    </span>
                    <span className="text-white font-semibold">
                        {quality.quality}
                    </span>
                    <span className="text-gray-400 text-xs">
                        - {quality.currentOperation}
                    </span>
                </div>
                <span className="text-white font-mono text-sm">
                    {quality.progress}%
                </span>
            </div>

            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                    className={`h-full ${getStatusColor(quality.status)} transition-all duration-300`}
                    style={{ width: `${quality.progress}%` }}
                />
            </div>

            {/* Upload Progress Details */}
            {quality.uploadedBytes > 0 && quality.totalBytes > 0 && (
                <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                    <span>
                        {(quality.uploadedBytes / (1024 * 1024)).toFixed(1)} MB
                        /{(quality.totalBytes / (1024 * 1024)).toFixed(1)} MB
                    </span>
                    {quality.segmentsTotal > 0 && (
                        <span>
                            {quality.segmentsCompleted} /{' '}
                            {quality.segmentsTotal} segments
                        </span>
                    )}
                </div>
            )}
        </div>
    )
}

// Example Usage Component
const VideoUploadDemo = () => {
    const [movieId, setMovieId] = useState('')
    const [objectType, setObjectType] = useState('')
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [uploadedMovieId, setUploadedMovieId] = useState(null)

    const handleFileSelect = (e) => {
        setFile(e.target.files[0])
    }

    const handleUpload = async () => {
        if (!file || !movieId) {
            alert('Please select a file and enter movie ID')
            return
        }

        setUploading(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('objectId', movieId)
        formData.append('objectType', objectType)

        try {
            const response = await fetch(
                'http://localhost:8082/api/v1/videos/upload',
                {
                    method: 'POST',
                    headers: {
                        Authorization: getLocalJwtToken()
                    },
                    body: formData
                }
            )

            if (response.ok) {
                const { success, data } = await response.json()
                if (success) {
                    setUploadedMovieId(data.movieId)
                }
            } else {
                alert('Upload failed')
                setUploading(false)
            }
        } catch (error) {
            console.error('Upload error:', error)
            alert('Upload failed: ' + error.message)
            setUploading(false)
        }
    }

    const handleComplete = (progress) => {
        console.log('Processing completed:', progress)
        alert('Video processing completed successfully!')
        setUploading(false)
    }

    const handleError = (error, progress) => {
        console.error('Processing error:', error)
        alert('Video processing failed: ' + error)
        setUploading(false)
    }

    return (
        <div className="min-h-screen bg-gray-950 p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold text-white mb-6">
                    🎬 Video Upload & Processing
                </h1>

                {/* Upload Form */}
                {!uploading && !uploadedMovieId && (
                    <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                        <h2 className="text-xl font-semibold text-white mb-4">
                            Upload Video
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Movie ID
                                </label>
                                <input
                                    type="text"
                                    value={movieId}
                                    onChange={(e) => setMovieId(e.target.value)}
                                    placeholder="e.g., movie123"
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Movie Type
                                </label>
                                <input
                                    type="text"
                                    value={objectType}
                                    onChange={(e) =>
                                        setObjectType(e.target.value)
                                    }
                                    placeholder="e.g., 1,2,3"
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">
                                    Video File
                                </label>
                                <input
                                    type="file"
                                    accept="video/*"
                                    onChange={handleFileSelect}
                                    className="w-full text-white"
                                />
                            </div>

                            <button
                                onClick={handleUpload}
                                disabled={!file || !movieId}
                                className="w-full px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-700 disabled:text-gray-500 text-white font-semibold rounded-lg transition"
                            >
                                Start Upload & Processing
                            </button>
                        </div>
                    </div>
                )}

                {/* Progress Display */}
                {uploadedMovieId && (
                    <VideoUploadProgress
                        movieId={uploadedMovieId}
                        onComplete={handleComplete}
                        onError={handleError}
                    />
                )}

                {/* Instructions */}
                <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
                    <h3 className="text-white font-semibold mb-3">
                        📝 Instructions
                    </h3>
                    <ul className="text-gray-400 text-sm space-y-2">
                        <li>1. Enter a unique Movie ID</li>
                        <li>2. Select a video file to upload</li>
                        <li>3. Click "Start Upload & Processing"</li>
                        <li>
                            4. Watch real-time progress updates via WebSocket
                        </li>
                        <li>
                            5. Processing will automatically encode multiple
                            qualities
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default VideoUploadDemo
