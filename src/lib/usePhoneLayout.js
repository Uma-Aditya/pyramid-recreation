import { useSyncExternalStore } from 'react';

const phone = typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)');
function subscribe(listener) {
  phone.addEventListener('change', listener);
  return () => phone.removeEventListener('change', listener);
}

export function usePhoneLayout() {
  return useSyncExternalStore(subscribe, () => phone.matches, () => false);
}
