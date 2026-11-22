'use client';

import React from 'react';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ className = '', children, ...props }: LabelProps) {
  return <label {...props} className={`block text-sm font-medium text-slate-700 ${className}`}>{children}</label>;
}