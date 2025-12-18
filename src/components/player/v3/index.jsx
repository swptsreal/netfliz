import React, { useEffect, useRef } from 'react';
import JWPlayer from './player';
import { useSelector } from 'react-redux';
import { CloseOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useDispatch } from 'react-redux';
import playerActions from '../../../redux/actions/player/Action';

const GlobalPlayer = () => {
    const dispatch = useDispatch();
    const playerContainerRef = useRef(null);
    const { currentMedia, isPlaying, isPlayerOpen } = useSelector((state) => state.player);
    
    const handleClosePlayer = () => {
        dispatch(playerActions.pause());
        dispatch(playerActions.closePlayer());
    };

    // Handle keyboard events
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isPlayerOpen) {
                handleClosePlayer();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isPlayerOpen]);

    if (!currentMedia || !isPlayerOpen) {
        return null;
    }

    return (
        <div 
            ref={playerContainerRef}
            className={`fixed inset-0 z-50 bg-black transition-opacity duration-300 ${
                isPlayerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
        >
            <div className="absolute top-4 right-4 z-50">
                <Button
                    type="text"
                    icon={<CloseOutlined className="text-white text-2xl" />}
                    onClick={handleClosePlayer}
                    className="bg-black bg-opacity-50 hover:bg-opacity-70"
                    style={{ width: 40, height: 40 }}
                />
            </div>
            
            <div className="w-full h-full">
                <JWPlayer 
                    src={currentMedia.url} 
                    videoId={currentMedia.id} 
                    autoplay={isPlaying}
                />
            </div>
        </div>
    );
};

export default GlobalPlayer;
