
import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  isActive: boolean;
  color?: string;
}

export const Visualizer: React.FC<VisualizerProps> = ({ isActive, color = '#3b82f6' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const bars = 20;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < bars; i++) {
        const h = Math.random() * (canvas.height * 0.8) + 5;
        const x = (canvas.width / bars) * i;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x + 2, (canvas.height - h) / 2, (canvas.width / bars) - 4, h, 4);
        ctx.fill();
      }
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [isActive, color]);

  return (
    <canvas 
      ref={canvasRef} 
      width={120} 
      height={40} 
      className={`transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0'}`}
    />
  );
};
