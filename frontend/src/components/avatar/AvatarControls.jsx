import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AvatarControls({ visible, onToggleVisibility }) {
  return (
    <button
      type="button"
      className="avatar-visibility-control"
      onClick={onToggleVisibility}
      title={visible ? 'Hide teacher' : 'Show teacher'}
      aria-label={visible ? 'Hide teacher avatar' : 'Show teacher avatar'}
      aria-pressed={visible}
    >
      {visible ? <Eye size={15} /> : <EyeOff size={15} />}
    </button>
  );
}