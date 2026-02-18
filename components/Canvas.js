import React, { useRef, useEffect, useState } from 'react';
import Pusher from 'pusher-js';

const Canvas = () => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#ff0000'); // Startfarbe Rot

  useEffect(() => {
    // 1. Pusher initialisieren (Echtzeit-Verbindung)
    const pusher = new Pusher('DEIN_PUSHER_KEY', {
      cluster: 'DEIN_CLUSTER',
    });

    const channel = pusher.subscribe('drawing-channel');

    // 2. Empfangen von Zeichnungen anderer Nutzer
    channel.bind('draw-event', (data) => {
      const { x, y, lastX, lastY, color: remoteColor } = data;
      drawOnCanvas(lastX, lastY, x, y, remoteColor);
    });

    return () => {
      pusher.unsubscribe('drawing-channel');
    };
  }, []);

  const drawOnCanvas = (prevX, prevY, x, y, strokeColor) => {
    const context = canvasRef.current.getContext('2d');
    context.beginPath();
    context.strokeStyle = strokeColor;
    context.lineWidth = 5;
    context.lineCap = 'round';
    context.moveTo(prevX, prevY);
    context.lineTo(x, y);
    context.stroke();
  };

  const handleMouseDown = (e) => {
    setIsDrawing(true);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const { offsetX, offsetY } = e.nativeEvent;
    // Hier senden wir die Daten an deine API, die sie an Pusher weiterleitet
    fetch('/api/draw', {
      method: 'POST',
      body: JSON.stringify({ x: offsetX, y: offsetY, color }),
    });
  };

  return (
    <div className="flex flex-col items-center justify-center p-5">
      <h1 className="text-2xl font-bold mb-4">Live Community Canvas 🎨</h1>
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseUp={() => setIsDrawing(false)}
        onMouseMove={handleMouseMove}
        width={800}
        height={600}
        className="border-4 border-gray-800 bg-white cursor-crosshair shadow-2xl rounded-lg"
      />
      <input 
        type="color" 
        value={color} 
        onChange={(e) => setColor(e.target.value)} 
        className="mt-4 w-20 h-10 cursor-pointer"
      />
    </div>
  );
};

export default Canvas;
