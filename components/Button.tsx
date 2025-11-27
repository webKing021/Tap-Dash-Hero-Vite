import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "px-8 py-4 font-display font-bold text-xl tracking-widest uppercase transition-all duration-200 clip-path-polygon";
  
  // Clip-path polygon for that sci-fi angled corner look
  const polygonStyle = {
    clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)'
  };

  const variants = {
    primary: "bg-neon-blue text-neon-dark hover:bg-white hover:shadow-[0_0_20px_rgba(0,243,255,0.6)]",
    secondary: "bg-transparent border-2 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-white hover:shadow-[0_0_20px_rgba(255,0,255,0.6)]"
  };

  return (
    <button
      style={polygonStyle}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};