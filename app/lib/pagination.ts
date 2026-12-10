export const MAX_OFFSET = 10_000;

export function readPage(value: string | string[] | undefined, size: number) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return 1;
  return Math.min(Number(value), Math.floor(MAX_OFFSET / size) + 1);
}
