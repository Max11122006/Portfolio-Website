/**
 * The meet-up finder from Friendly: a sweep line over each day's start and end
 * times, scoring every stretch where at least two people are free by
 * people × minutes. Times are minutes after midnight.
 */
export interface Block {
  person: string;
  day: number;
  start: number;
  end: number;
}

export interface Slot {
  day: number;
  start: number;
  end: number;
  people: string[];
  score: number;
}

export function bestSlots(blocks: Block[], limit = 3): Slot[] {
  const slots: Slot[] = [];

  for (const day of new Set(blocks.map((block) => block.day))) {
    const events = blocks
      .filter((block) => block.day === day)
      .flatMap((block) => [
        { time: block.start, person: block.person, change: 1 },
        { time: block.end, person: block.person, change: -1 },
      ])
      // Ends sort before starts, so touching blocks don't create empty slots.
      .sort((a, b) => a.time - b.time || a.change - b.change);

    const open = new Map<string, number>();
    let from = 0;
    for (const event of events) {
      const free = [...open.keys()];
      if (free.length >= 2 && event.time > from) {
        slots.push({ day, start: from, end: event.time, people: free, score: free.length * (event.time - from) });
      }
      const count = (open.get(event.person) ?? 0) + event.change;
      if (count > 0) open.set(event.person, count);
      else open.delete(event.person);
      from = event.time;
    }
  }

  return slots.sort((a, b) => b.score - a.score).slice(0, limit);
}
