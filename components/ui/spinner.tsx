import React from 'react'
import { cn } from '@/lib/utils'

interface SpinnerProps extends React.SVGProps<SVGSVGElement> {
  size?: 'sm' | 'md' | 'lg'
}

const Spinner = ({ size = 'md', className, ...props }: SpinnerProps) => {
  const spinnerSize = {
    sm: 'h-5 w-5',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  // Modern gradient ring using SVG defs
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className={cn('animate-spin', spinnerSize[size], 'text-indigo-600', className)}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
      </defs>

      <g fill="none" stroke="url(#g)" strokeWidth="4" strokeLinecap="round">
        {/* Arc */}
        <path d="M24 4 a20 20 0 0 1 0 40 a20 20 0 0 1 0 -40" strokeDasharray="63 120" strokeDashoffset="0" />
      </g>

      {/* Inner subtle dot to provide a clean modern feel */}
      <circle cx="36" cy="12" r="2.5" fill="#ec4899" opacity="0.95" />
    </svg>
  )
}

export { Spinner }