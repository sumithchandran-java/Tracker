import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = false,
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl border border-slate-800/80 bg-slate-900/70 backdrop-blur-md p-4 sm:p-5 transition-all duration-200 ${
        hoverEffect ? 'hover:border-slate-700 hover:shadow-lg hover:shadow-slate-950/50' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
