import React, { useState, useRef, useEffect } from 'react';
import { Camera, Download, RotateCcw, Image } from 'lucide-react';

export default function Photobooth() {
  const [photos, setPhotos] = useState([]);
  const [stream, setStream] = useState(null);
  const [countdown, setCountdown] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);
    
    return canvas.toDataURL('image/png');
  };

  const startPhotoSession = () => {
    setPhotos([]);
    setCurrentPhotoIndex(0);
    setIsCapturing(true);
    takePhotoWithCountdown(0);
  };

  const takePhotoWithCountdown = (index) => {
    if (index >= 3) {
      setIsCapturing(false);
      setCountdown(0);
      return;
    }

    let count = 3;
    setCountdown(count);

    const countdownInterval = setInterval(() => {
      count--;
      setCountdown(count);

      if (count === 0) {
        clearInterval(countdownInterval);
        const photo = capturePhoto();
        setPhotos(prev => [...prev, photo]);
        setCurrentPhotoIndex(index + 1);
        
        setTimeout(() => {
          takePhotoWithCountdown(index + 1);
        }, 1000);
      }
    }, 1000);
  };

  const downloadStrip = () => {
    const stripCanvas = document.createElement('canvas');
    const ctx = stripCanvas.getContext('2d');
    const stripWidth = 400;
    const photoHeight = 300;
    const padding = 20;
    const headerHeight = 60;
    
    stripCanvas.width = stripWidth;
    stripCanvas.height = (photoHeight * 3) + (padding * 4) + headerHeight;

    const gradient = ctx.createLinearGradient(0, 0, 0, stripCanvas.height);
    gradient.addColorStop(0, '#E9D5FF');
    gradient.addColorStop(0.5, '#DDD6FE');
    gradient.addColorStop(1, '#C4B5FD');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('✨ Photo Booth ✨', stripWidth / 2, 40);

    photos.forEach((photo, index) => {
      const img = new window.Image();
      img.src = photo;
      img.onload = () => {
        const y = headerHeight + padding + (index * (photoHeight + padding));
        ctx.drawImage(img, padding, y, stripWidth - (padding * 2), photoHeight);
        
        if (index === photos.length - 1) {
          const link = document.createElement('a');
          link.download = 'photobooth-strip.png';
          link.href = stripCanvas.toDataURL();
          link.click();
        }
      };
    });
  };

  const reset = () => {
    setPhotos([]);
    setCurrentPhotoIndex(0);
    setIsCapturing(false);
    setCountdown(0);
  };

  return (
    <>
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css');
        
        body {
          margin: 0;
          padding: 0;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #E9D5FF 0%, #DDD6FE 50%, #C4B5FD 100%);
          min-height: 100vh;
        }

        .photobooth-container {
          padding: 2rem;
          min-height: 100vh;
        }

        .header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .header h1 {
          color: #7C3AED;
          font-size: 3rem;
          font-weight: bold;
          text-shadow: 2px 2px 4px rgba(124, 58, 237, 0.1);
          margin-bottom: 0.5rem;
        }

        .header p {
          color: #8B5CF6;
          font-size: 1.2rem;
        }

        .content-wrapper {
          display: flex;
          gap: 2rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .camera-section {
          flex: 1;
          max-width: 640px;
          min-width: 300px;
        }

        .video-container {
          position: relative;
          background: white;
          border-radius: 20px;
          padding: 1rem;
          box-shadow: 0 10px 30px rgba(124, 58, 237, 0.2);
          margin-bottom: 1.5rem;
        }

        video {
          width: 100%;
          height: auto;
          border-radius: 15px;
          display: block;
        }

        .countdown-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(124, 58, 237, 0.8);
          border-radius: 15px;
          margin: 1rem;
        }

        .countdown-number {
          font-size: 8rem;
          color: white;
          font-weight: bold;
          animation: pulse 1s ease-in-out;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        .controls {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .btn-photobooth {
          padding: 1rem 2rem;
          font-size: 1.1rem;
          border-radius: 50px;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
        }

        .btn-primary-custom {
          background: linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%);
          color: white;
        }

        .btn-primary-custom:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(124, 58, 237, 0.4);
        }

        .btn-primary-custom:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .btn-secondary-custom {
          background: white;
          color: #8B5CF6;
        }

        .btn-secondary-custom:hover {
          transform: translateY(-2px);
          background: #F3F4F6;
        }

        .strip-section {
          flex: 0 0 450px;
          min-width: 300px;
        }

        .photo-strip {
          background: linear-gradient(180deg, #E9D5FF 0%, #DDD6FE 50%, #C4B5FD 100%);
          border-radius: 20px;
          padding: 1.5rem;
          box-shadow: 0 10px 30px rgba(124, 58, 237, 0.2);
        }

        .strip-header {
          text-align: center;
          color: white;
          font-size: 1.5rem;
          font-weight: bold;
          margin-bottom: 1rem;
          text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
        }

        .photo-slots {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .photo-slot {
          background: white;
          border-radius: 15px;
          overflow: hidden;
          aspect-ratio: 4/3;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .photo-slot img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .empty-slot {
          color: #C4B5FD;
          font-size: 3rem;
        }

        .photo-number {
          position: absolute;
          top: 10px;
          left: 10px;
          background: rgba(124, 58, 237, 0.8);
          color: white;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        canvas {
          display: none;
        }

        @media (max-width: 768px) {
          .header h1 {
            font-size: 2rem;
          }
          
          .content-wrapper {
            flex-direction: column;
            align-items: center;
          }
          
          .strip-section {
            flex: 1;
            width: 100%;
            max-width: 450px;
          }
        }
      `}</style>

      <div className="photobooth-container">
        <div className="header">
          <h1>✨ Pastel Photobooth ✨</h1>
          <p>Strike a pose and capture your moments!</p>
        </div>

        <div className="content-wrapper">
          <div className="camera-section">
            <div className="video-container">
              <video ref={videoRef} autoPlay playsInline />
              {countdown > 0 && (
                <div className="countdown-overlay">
                  <div className="countdown-number">{countdown}</div>
                </div>
              )}
            </div>

            <div className="controls">
              <button
                className="btn-photobooth btn-primary-custom"
                onClick={startPhotoSession}
                disabled={isCapturing}
              >
                <Camera size={24} />
                {isCapturing ? 'Capturing...' : 'Take 3 Photos'}
              </button>

              {photos.length === 3 && (
                <>
                  <button
                    className="btn-photobooth btn-secondary-custom"
                    onClick={downloadStrip}
                  >
                    <Download size={24} />
                    Download Strip
                  </button>
                  <button
                    className="btn-photobooth btn-secondary-custom"
                    onClick={reset}
                  >
                    <RotateCcw size={24} />
                    Start Over
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="strip-section">
            <div className="photo-strip">
              <div className="strip-header">✨ Photo Booth ✨</div>
              <div className="photo-slots">
                {[0, 1, 2].map((index) => (
                  <div key={index} className="photo-slot">
                    {photos[index] ? (
                      <>
                        <img src={photos[index]} alt={`Photo ${index + 1}`} />
                        <div className="photo-number">{index + 1}</div>
                      </>
                    ) : (
                      <div className="empty-slot">
                        <Image size={48} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <canvas ref={canvasRef} />
      </div>
    </>
  );
}