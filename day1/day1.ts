import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem } from "effect";

const FILE_NAME = "input.txt";

const splitIntoLines = (content: string) => content.split("\n").filter(ele => ele);
const convertLinesToNumbers = (lines: string[]) => lines.map(line => parseInt(line, 10));
const uniqueList = <A>(ls: A[]) => [...new Set(ls)]
const countDict = <A>(ls: A[]) => ls.reduce((prev, curr) => {
  prev.set(curr, (prev.get(curr) || 0) + 1);
  return prev;
}, new Map<A, number>());
const removeItem = <A>(ls: A[], item: A) => {
  const index = ls.indexOf(item);
  ls.splice(index, 1);
}
const getMaxInListByCountDict = <A>(ls: A[], countDict: Map<A, number>) => ls.reduce((prev, curr) => ((countDict.get(curr) || 0) > (countDict.get(prev) || 0)) ? curr : prev);
const getMinInListByCountDict = <A>(ls: A[], countDict: Map<A, number>) => ls.reduce((prev, curr) => ((countDict.get(curr) || Number.MAX_SAFE_INTEGER) < (countDict.get(prev) || Number.MAX_SAFE_INTEGER)) ? curr : prev);
const repeat = <A>(func: () => A, count: number) => {
  const results: A[] = [];
  for (let i = 0; i < count; i++) {
    results.push(func());
  }
  return results;
}

const programPart1 = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(FILE_NAME);
  const lines = splitIntoLines(content);
  const ids = convertLinesToNumbers(lines);

  const uniqueIds = uniqueList(ids);
  const countDictOfIds = countDict(ids);

  const getMaxAndRemove = () => {
    const maxId = getMaxInListByCountDict(uniqueIds, countDictOfIds);
    removeItem(uniqueIds, maxId);
    return maxId;
  }

  const maxIds = repeat(getMaxAndRemove, 3);
  const result = maxIds.reduce((prev, current) => prev * current, 1);
  console.log(result);
});

const programPart2 = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(FILE_NAME);
  const lines = splitIntoLines(content);
  const ids = convertLinesToNumbers(lines);

  const uniqueIds = uniqueList(ids);
  const countDictOfIds = countDict(ids);

  const getMinAndRemove = () => {
    const minId = getMinInListByCountDict(uniqueIds, countDictOfIds);
    removeItem(uniqueIds, minId);
    return minId;
  }

  const maxIds = repeat(getMinAndRemove, 3);
  const result = maxIds.reduce((prev, current) => prev * current, 1);
  console.log(result);
});

BunRuntime.runMain(programPart2.pipe(Effect.provide(BunServices.layer)));
