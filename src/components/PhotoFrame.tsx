import React, { useEffect, useState } from 'react';

interface PhotoFrameProps {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  children?: React.ReactNode;
  priority?: boolean;
}

export const PhotoFrame: React.FC<PhotoFrameProps> = ({
  src,
  fallbackSrc,
  alt,
  className = '',
  imgClassName = '',
  children,
  priority = false,
}) => {
  const activeSrc = src || fallbackSrc;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [activeSrc]);

  return (
    <div
      className={`relative overflow-hidden bg-linear-to-br from-rose-900 via-stone-800 to-amber-900 ${className}`}
    >
      {activeSrc && !failed && (
        <img
          key={activeSrc}
          src={activeSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      )}
      {children}
    </div>
  );
};
