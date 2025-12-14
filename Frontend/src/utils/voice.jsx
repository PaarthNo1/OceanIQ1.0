import 'regenerator-runtime/runtime';



let speechUtterance = null;

export const speakText = (text, onEndCallback) => {
    if (!window.speechSynthesis) {
        console.error("Browser does not support speech synthesis");
        return;
    }

    window.speechSynthesis.cancel();

    speechUtterance = new SpeechSynthesisUtterance(text);

   
    speechUtterance.rate = 1.0;
    speechUtterance.pitch = 1.0;

    if (onEndCallback) {
        speechUtterance.onend = onEndCallback;
    }

    window.speechSynthesis.speak(speechUtterance);
};

export const stopSpeaking = () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
};

export const isSpeaking = () => {
    return window.speechSynthesis ? window.speechSynthesis.speaking : false;
};
