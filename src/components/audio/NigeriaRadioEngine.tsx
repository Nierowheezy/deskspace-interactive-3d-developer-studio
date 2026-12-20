import { useEffect, useRef } from 'react';
import { useStudioStore } from '../../store/useStudioStore';

/**
 * Persistent headless audio engine for Nigerian live radio streams.
 * Stays mounted across workspace modals so radio keeps playing while exploring.
 */
export function NigeriaRadioEngine() {
  const radioStations = useStudioStore((s) => s.radioStations);
  const activeStationId = useStudioStore((s) => s.activeStationId);
  const radioPlaying = useStudioStore((s) => s.radioPlaying);
  const radioVolume = useStudioStore((s) => s.radioVolume);
  const soundEnabled = useStudioStore((s) => s.soundEnabled);
  const setRadioStatus = useStudioStore((s) => s.setRadioStatus);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUrlRef = useRef<string>('');
  const playingIntentRef = useRef<boolean>(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audioRef.current = audio;

    const handlePlaying = () => {
      if (playingIntentRef.current) {
        setRadioStatus('playing');
      }
    };
    const handleWaiting = () => {
      if (playingIntentRef.current) {
        setRadioStatus('connecting');
      }
    };
    const handleError = () => {
      if (playingIntentRef.current) {
        setRadioStatus('error');
      }
    };
    const handlePause = () => {
      if (!playingIntentRef.current) {
        setRadioStatus('idle');
      }
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('loadstart', handleWaiting);
    audio.addEventListener('error', handleError);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('loadstart', handleWaiting);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [setRadioStatus]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = soundEnabled ? radioVolume : 0;
  }, [radioVolume, soundEnabled]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const station =
      radioStations.find((s) => s.id === activeStationId) ?? radioStations[0];
    if (!station) return;

    playingIntentRef.current = radioPlaying;

    if (!radioPlaying) {
      audio.pause();
      if (currentUrlRef.current) {
        // Release open stream socket cleanly so live broadcast doesn't buffer in background
        audio.removeAttribute('src');
        audio.load();
        currentUrlRef.current = '';
      }
      setRadioStatus('idle');
      return;
    }

    setRadioStatus('connecting');
    if (currentUrlRef.current !== station.streamUrl) {
      currentUrlRef.current = station.streamUrl;
      audio.src = station.streamUrl;
      audio.load();
    }

    audio.volume = soundEnabled ? radioVolume : 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (playingIntentRef.current) {
          setRadioStatus('error');
        }
      });
    }
  }, [activeStationId, radioPlaying, radioStations, setRadioStatus]);

  return null;
}
