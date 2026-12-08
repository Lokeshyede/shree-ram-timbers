import { useEffect, useState } from 'react';
import { subscribeScrollUI, type ScrollUIState } from '../animations/scrollController';

export function useScrollUI(): ScrollUIState {
  const [state, setState] = useState<ScrollUIState>({
    activeScene: 'hero',
    activeSceneProgress: 0,
    selectedSpeciesIndex: 0,
    craftsmanshipStage: 0,
    showroomFocusIndex: 0,
    webglAvailable: true,
  });

  useEffect(() => {
    return subscribeScrollUI(setState);
  }, []);

  return state;
}
