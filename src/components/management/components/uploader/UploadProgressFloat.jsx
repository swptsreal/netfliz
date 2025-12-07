import React from 'react'
import UploadProgress from './UploadProgress'

const UploadProgressFloat = ({
    uploading = false,
    objectId,
    onComplete,
    onError
}) => {
    // if (!uploading) return null

    return (
        <div className="fixed bottom-3 right-3 z-[9999] bg-white shadow-lg rounded-lg p-2 flex items-center justify-center">
            <UploadProgress
                objectId={objectId}
                uploading={uploading}
                onComplete={onComplete}
                onError={onError}
            />
        </div>
    )
}

export default UploadProgressFloat
