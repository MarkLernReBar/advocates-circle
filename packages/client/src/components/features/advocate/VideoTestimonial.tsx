import React, { useState, useRef, useEffect } from 'react';

interface VideoTestimonialProps {
  questions: string[];
  onComplete: (videoUrls: string[]) => void;
  onCancel: () => void;
}

const VideoTestimonial: React.FC<VideoTestimonialProps> = ({
  questions,
  onComplete,
  onCancel
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideos, setRecordedVideos] = useState<string[]>(Array(questions.length).fill(''));
  const [countdown, setCountdown] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  
  const MIN_RECORDING_TIME = 10; // minimum 10 seconds
  const MAX_RECORDING_TIME = 60; // maximum 60 seconds
  
  // Set up camera access
  useEffect(() => {
    const setupCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        
        streamRef.current = stream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error('Error accessing camera:', err);
        setRecordingError('Could not access camera or microphone. Please ensure you have granted the necessary permissions.');
      }
    };
    
    setupCamera();
    
    // Cleanup: stop all media tracks when component unmounts
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  const startCountdown = () => {
    setCountdown(3);
    const timer = window.setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          startRecording();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  const startRecording = () => {
    if (!streamRef.current) return;
    
    setIsRecording(true);
    setRecordingTime(0);
    
    const mediaRecorder = new MediaRecorder(streamRef.current);
    mediaRecorderRef.current = mediaRecorder;
    chunksRef.current = [];
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };
    
    mediaRecorder.onstop = () => {
      const videoBlob = new Blob(chunksRef.current, { type: 'video/webm' });
      const videoUrl = URL.createObjectURL(videoBlob);
      
      // Save the recorded video for the current question
      const updatedVideos = [...recordedVideos];
      updatedVideos[currentQuestionIndex] = videoUrl;
      setRecordedVideos(updatedVideos);
      
      setShowPreview(true);
      setIsRecording(false);
    };
    
    mediaRecorder.start();
    
    // Start the recording timer
    timerRef.current = window.setInterval(() => {
      setRecordingTime(prevTime => {
        const newTime = prevTime + 1;
        
        // Auto-stop recording if maximum time is reached
        if (newTime >= MAX_RECORDING_TIME) {
          stopRecording();
        }
        
        return newTime;
      });
    }, 1000);
  };
  
  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };
  
  const handleReRecord = () => {
    setShowPreview(false);
  };
  
  const handleNextQuestion = () => {
    setShowPreview(false);
    setCurrentQuestionIndex(currentQuestionIndex + 1);
  };
  
  const handlePreviousQuestion = () => {
    setShowPreview(false);
    setCurrentQuestionIndex(currentQuestionIndex - 1);
  };
  
  const handleFinish = () => {
    // Filter out any empty video URLs (in case some questions were skipped)
    const completedVideos = recordedVideos.filter(url => url !== '');
    onComplete(completedVideos);
  };
  
  const renderRecordingUI = () => {
    if (countdown > 0) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white">
          <div className="text-6xl font-bold">{countdown}</div>
        </div>
      );
    }
    
    if (isRecording) {
      return (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center">
          <div className="bg-black bg-opacity-70 text-white px-4 py-2 rounded-full flex items-center">
            <div className="w-3 h-3 rounded-full bg-red-600 mr-2 animate-pulse"></div>
            <span>{recordingTime}s</span>
            <span className="mx-2">/</span>
            <span>{MAX_RECORDING_TIME}s</span>
            <button
              onClick={stopRecording}
              disabled={recordingTime < MIN_RECORDING_TIME}
              className={`ml-4 px-3 py-1 rounded-full ${
                recordingTime < MIN_RECORDING_TIME
                  ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {recordingTime < MIN_RECORDING_TIME 
                ? `Wait ${MIN_RECORDING_TIME - recordingTime}s` 
                : 'Stop'}
            </button>
          </div>
        </div>
      );
    }
    
    return null;
  };
  
  if (recordingError) {
    return (
      <div className="p-6 bg-red-50 rounded-lg text-center">
        <p className="text-red-600 mb-4">{recordingError}</p>
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Cancel
        </button>
      </div>
    );
  }
  
  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="p-6 border-b">
        <h2 className="text-xl font-semibold mb-2">Video Testimonial</h2>
        <p className="text-gray-600">
          Question {currentQuestionIndex + 1} of {questions.length}
        </p>
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-medium mb-4">{questions[currentQuestionIndex]}</h3>
        
        <div className="relative aspect-video bg-black rounded-lg overflow-hidden mb-4">
          {showPreview ? (
            <video 
              src={recordedVideos[currentQuestionIndex]} 
              controls
              className="w-full h-full"
            />
          ) : (
            <>
              <video 
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full"
              />
              {renderRecordingUI()}
            </>
          )}
        </div>
        
        <div className="flex flex-wrap gap-3 justify-center">
          {showPreview ? (
            <>
              <button 
                onClick={handleReRecord}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Record Again
              </button>
              
              {currentQuestionIndex > 0 && (
                <button 
                  onClick={handlePreviousQuestion}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Previous Question
                </button>
              )}
              
              {currentQuestionIndex < questions.length - 1 ? (
                <button 
                  onClick={handleNextQuestion}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Next Question
                </button>
              ) : (
                <button 
                  onClick={handleFinish}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Finish
                </button>
              )}
            </>
          ) : (
            <>
              <button 
                onClick={onCancel}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              
              <button 
                onClick={startCountdown}
                disabled={isRecording || countdown > 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isRecording ? 'Recording...' : 'Start Recording'}
              </button>
            </>
          )}
        </div>
        
        <div className="mt-6 text-sm text-gray-500">
          <p>Tips:</p>
          <ul className="list-disc ml-5">
            <li>Ensure you're in a quiet environment with good lighting</li>
            <li>Speak clearly and at a normal pace</li>
            <li>Keep your answers between 10-60 seconds</li>
            <li>Look directly at the camera when speaking</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VideoTestimonial; 