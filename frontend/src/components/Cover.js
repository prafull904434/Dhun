import { useState } from 'react';
import { FiMusic, FiUser } from 'react-icons/fi';
import { mediaUrl } from '../api/client';

/** Image with a neutral placeholder if it is missing or fails to load. */
export default function Cover({ src, alt = '', className = '', round = false }) {
  const [failed, setFailed] = useState(false);
  const shape = round ? 'rounded-full' : 'rounded-md';

  if (!src || failed) {
    const Icon = round ? FiUser : FiMusic;
    return (
      <div className={`flex items-center justify-center bg-raised text-muted ${shape} ${className}`} aria-hidden="true">
        <Icon className="h-1/3 w-1/3" />
      </div>
    );
  }
  return (
    <img src={mediaUrl(src)} alt={alt} loading="lazy" onError={() => setFailed(true)}
      className={`object-cover ${shape} ${className}`} />
  );
}
