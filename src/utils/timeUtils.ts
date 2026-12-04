/**
 * Time utility functions for Asia/Manila (PHT, UTC+8) countdown
 */

export interface TimeRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

/**
 * Calculates time remaining until target ISO string date in Asia/Manila timezone
 */
export function calculateTimeRemaining(
  targetDateIso: string,
  simulatedTimeMs?: number
): TimeRemaining {
  const targetDate = new Date(targetDateIso);
  const targetTime = targetDate.getTime();
  const currentTime = simulatedTimeMs !== undefined ? simulatedTimeMs : Date.now();

  const totalMs = targetTime - currentTime;

  if (totalMs <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isComplete: true
    };
  }

  const seconds = Math.floor((totalMs / 1000) % 60);
  const minutes = Math.floor((totalMs / (1000 * 60)) % 60);
  const hours = Math.floor((totalMs / (1000 * 60 * 60)) % 24);
  const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));

  return {
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    isComplete: false
  };
}

/**
 * Format a number to always have at least two digits with leading zero
 */
export function padZero(num: number): string {
  return num.toString().padStart(2, '0');
}
