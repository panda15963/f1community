"use client";

import { useCallback, useEffect, useState } from "react";
import { CURRENT_F1_SEASON } from "@/lib/constants/f1";
import { getRacesBySeason } from "../services/raceService";
import type { Race } from "../types/race";

export function useRaces(season = CURRENT_F1_SEASON) {
  const [races, setRaces] = useState<Race[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getRacesBySeason(season);
      setRaces(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "레이스 일정을 불러오지 못했습니다."
      );
    } finally {
      setIsLoading(false);
    }
  }, [season]);

  useEffect(() => {
    let cancelled = false;

    getRacesBySeason(season)
      .then((data) => {
        if (!cancelled) {
          setRaces(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "레이스 일정을 불러오지 못했습니다."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [season]);

  return { races, isLoading, error, refetch };
}
