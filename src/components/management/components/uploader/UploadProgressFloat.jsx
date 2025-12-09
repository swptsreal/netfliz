import React from 'react'
import UploadProgress from './UploadProgress'

const UploadProgressFloat = ({
    uploading = false,
    objectId,
    onComplete,
    onError
}) => {
    return (
        <div
            className={`upload-progress-float ${uploading ? 'opacity-100' : 'opacity-0'}`}
        >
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
