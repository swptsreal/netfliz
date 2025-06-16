export const videoJsOptions = {
    controls: true,
    autoplay: false,
    preload: 'auto',
    fluid: true,
    aspectRatio: '16:9',
    language: 'vi',
    responsive: true,
    controlBar: {
        volumePanel: { inline: false },
        skipButtons: {
            forward: 10,
            backward: 10,
        }
    },
    playbackRates: [0.5, 1, 1.25, 1.5, 2],
    tracks: [
        {
            kind: 'subtitles',
            src: 'https://example.com/subs-en.vtt',
            srclang: 'en',
            label: 'English',
            default: true
        }
    ],
    hotkeys: {
        enableVolumeScroll: false,
        seekStep: 10
    },
    plugins: {

    }
};
