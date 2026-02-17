
export interface Prayer {
  id: string;
  name: string;
  icon: string;
  description: string;
  points: number;
  category: 'فرض' | 'سنة' | 'نافلة' | 'قيام';
}

export interface Task {
  id: string;
  text: string;
  done: boolean;
  addedAt: string;
  doneAt?: string | null;
}

export interface Achievement {
  id: string;
  name: string;
  icon: string;
}

export interface Zikr {
  id: string;
  text: string;
  count: number;
  points: number;
}

export interface DayData {
  prayers: Record<string, boolean>;
  quranJuz: number[];
  tasks: Task[];
  frogTask: string;
  frogDone: boolean;
  azkar: Record<string, number>; // stores zikrId -> currentCount
  points: number;
}

export interface PrayerTime {
  n: string;
  v: string;
}
