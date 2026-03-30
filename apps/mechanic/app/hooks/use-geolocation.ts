"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export type GeolocationState = {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  error: string | null;
  loading: boolean;
};

const defaultState: GeolocationState = {
  lat: null,
  lng: null,
  accuracy: null,
  error: null,
  loading: true,
};

/**
 * Custom hook that watches the device's GPS position using the
 * Geolocation API. Automatically cleans up the watcher on unmount.
 *
 * @param options - PositionOptions passed to watchPosition
 * @returns Current geolocation state
 */
export function useGeolocation(
  options?: PositionOptions
): GeolocationState {
  const [state, setState] = useState<GeolocationState>(defaultState);
  const watchIdRef = useRef<number | null>(null);

  const onSuccess = useCallback((position: GeolocationPosition) => {
    setState({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
      error: null,
      loading: false,
    });
  }, []);

  const onError = useCallback((positionError: GeolocationPositionError) => {
    setState((prev) => ({
      ...prev,
      error: positionError.message,
      loading: false,
    }));
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: "Geolocation is not supported by this browser",
        loading: false,
      }));
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      onSuccess,
      onError,
      {
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 0,
        ...options,
      }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
    // Stringify options to keep a stable dependency -- options is typically
    // defined inline and would cause re-renders otherwise.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSuccess, onError, JSON.stringify(options)]);

  return state;
}
