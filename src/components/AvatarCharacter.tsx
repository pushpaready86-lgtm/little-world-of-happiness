import { useEffect, useState } from 'react';
import type { AvatarPose } from '../types';

interface AvatarCharacterProps {
  pose: AvatarPose;
  alt: string;
  large?: boolean;
}

const POSE_SRC: Record<AvatarPose, string> = {
  wave: '/assets/avatar/charan-wave.jpg',
  smile: '/assets/avatar/charan-smile.jpg',
  heart: '/assets/avatar/charan-heart.jpg',
  peace: '/assets/avatar/charan-peace.jpg',
  dreamy: '/assets/avatar/charan-dreamy.jpg',
};

export function AvatarCharacter({ pose, alt, large = false }: AvatarCharacterProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [pose]);

  return (
    <div className={`avatar-frame ${large ? 'large' : ''}`}>
      {failed ? (
        <div className="avatar-fallback" role="img" aria-label={alt}>
          <span style={{ fontSize: '2.4rem' }} aria-hidden="true">
            ✨
          </span>
          <span>Charan</span>
        </div>
      ) : (
        <img
          src={POSE_SRC[pose]}
          alt={alt}
          onError={() => setFailed(true)}
          decoding="async"
        />
      )}
    </div>
  );
}
