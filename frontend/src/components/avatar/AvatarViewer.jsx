import React, { lazy, Suspense, useState } from 'react';
import AvatarSelector from './AvatarSelector.jsx';
import AvatarControls from './AvatarControls.jsx';
import { getAvatarState } from './AvatarController.jsx';

const AvatarScene = lazy(() => import('./AvatarScene.jsx'));

export default function AvatarViewer({ animation, speaking }) {
  const [teacher, setTeacher] = useState('female');
  const [visible, setVisible] = useState(true);
  const avatarState = getAvatarState({ animation }, speaking);

  return (
    <section className="avatar-viewer" aria-label="3D science teacher">
      <header className="avatar-viewer-header">
        <AvatarSelector teacher={teacher} onChange={setTeacher} />
        <AvatarControls
          visible={visible}
          onToggleVisibility={() => setVisible((previous) => !previous)}
        />
      </header>
      {visible ? (
        <Suspense fallback={<div className="avatar-scene-loading">Loading 3D teacher…</div>}>
          <AvatarScene
            teacher={teacher}
            animation={avatarState.animation}
            speaking={speaking}
          />
        </Suspense>
      ) : (
        <div className="avatar-hidden-state">Teacher hidden</div>
      )}
      <p className="avatar-model-caption">Procedural 3D preview · replaceable by a rigged teacher model</p>
    </section>
  );
}