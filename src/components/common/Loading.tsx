import React from 'react';
import clsx from 'clsx';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
  message?: string;
}

export const Loading: React.FC<LoadingProps> = ({
  size = 'md',
  fullScreen = false,
  message,
}) => {
  const sizeMap = {
    sm: 'h-6 w-6',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  const spinner = (
    <div className={clsx('animate-spin rounded-full border-b-2 border-primary-500', sizeMap[size])} />
  );

  if (fullScreen) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        {spinner}
        {message && <p className="mt-4 text-gray-600 dark:text-gray-400">{message}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center">
      {spinner}
      {message && <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{message}</p>}
    </div>
  );
};

export default Loading;