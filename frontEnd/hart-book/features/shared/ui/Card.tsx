'use client';

import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={`
        bg-white rounded-2xl border border-slate-200/80 shadow-sm
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = '', children, ...props }: CardProps) {
  return <div {...props} className={`px-6 py-6 border-b border-slate-200/50 ${className}`}>{children}</div>;
}

export function CardTitle({ className = '', children, ...props }: CardProps) {
  return <h1 {...props} className={`text-2xl font-bold text-slate-950 tracking-tight ${className}`}>{children}</h1>;
}

export function CardDescription({ className = '', children, ...props }: CardProps) {
  return <p {...props} className={`text-sm text-slate-500 mt-1 ${className}`}>{children}</p>;
}

export function CardContent({ className = '', children, ...props }: CardProps) {
  return <div {...props} className={`px-6 py-6 ${className}`}>{children}</div>;
}

export function CardFooter({ className = '', children, ...props }: CardProps) {
  return <div {...props} className={`px-6 py-4 border-t border-slate-200/50 ${className}`}>{children}</div>;
}