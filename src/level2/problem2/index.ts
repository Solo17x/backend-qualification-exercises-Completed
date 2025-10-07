export type DowntimeLogs = [Date, Date][];

export function merge(...args: DowntimeLogs[]): DowntimeLogs {
  // mutiple array
  const all = args.flat();

  // no logs no problem for array 
  if (all.length === 0) return [];

  // mangrugi oras dituyen 
  all.sort((a, b) => a[0].getTime() - b[0].getTime());

  const merged: DowntimeLogs = [];
  let [currentStart, currentEnd] = all[0];

  for (let i = 1; i < all.length; i++) {
    const [nextStart, nextEnd] = all[i];

    if (nextStart.getTime() <= currentEnd.getTime()) {
      // extended time 
      if (nextEnd.getTime() > currentEnd.getTime()) {
        currentEnd = nextEnd;
      }
    } else {
      // push the new one 
      merged.push([currentStart, currentEnd]);
      currentStart = nextStart;
      currentEnd = nextEnd;
    }
  }

  // push the lassssst interval
  merged.push([currentStart, currentEnd]);

  return merged;
}
