import React from 'react'
import UploadProgress from './UploadProgress'
import { CloseOutlined } from '@ant-design/icons'
import PropTypes from 'prop-types'

const UploadProgressFloat = ({
    uploading = false,
    objectId,
    onComplete,
    onError,
    onClose
}) => {
    if (!uploading) return null;
    
    return (
        <div className="upload-progress-float">
            <UploadProgress
                objectId={objectId}
                uploading={uploading}
                onComplete={onComplete}
                onError={onError}
            />
            <div className="close hover:bg-gray-200" onClick={onClose}>
                <CloseOutlined style={{ color: '#ccc' }} />
            </div>
        </div>
    )
}

UploadProgressFloat.propTypes = {
    uploading: PropTypes.bool,
    objectId: PropTypes.string,
    onComplete: PropTypes.func,
    onError: PropTypes.func,
    onClose: PropTypes.func
}

export default UploadProgressFloat
