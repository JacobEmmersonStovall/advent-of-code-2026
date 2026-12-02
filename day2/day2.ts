import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Option } from "effect";

const FILE_NAME = "input.txt";

const colorToIndexMap: Record<string, number> = {
  "r": 0,
  "o": 1,
  "y": 2,
  "g": 3,
  "b": 4,
  "v": 5
};

const distanceMatrix = [
  [6, 1, 2, 3, 4, 5],
  [5, 6, 1, 2, 3, 4],
  [4, 5, 6, 1, 2, 3],
  [3, 4, 5, 6, 1, 2],
  [2, 3, 4, 5, 6, 1],
  [1, 2, 3, 4, 5, 6]
];

// I spent more time making this lazy nonsense for part2 than I would have if I had just wrote
// a sorting algo for the direction input probably.
const getCurrentFarthestOnCountMap = (currChar: string, dirCountMap: Record<string, number>)  => {
  const possibleDirections = Object.keys(dirCountMap).filter(ele => (dirCountMap[ele] || 0) > 0);
  if (possibleDirections.length <= 0) {
    return Option.none<string>();
  }
  const farthestDir = possibleDirections.reduce((prev, curr) => {
    if (prev === undefined) {
      return curr;
    }
    const currentIndex = colorToIndexMap[currChar];
    const prevToTest = colorToIndexMap[prev];
    const currToTest = colorToIndexMap[curr];
    if (currentIndex === undefined || prevToTest === undefined || currToTest === undefined) {
      throw new Error("Something Went Wrong");
    }

    return distanceMatrix[currentIndex]![currToTest]! > distanceMatrix[currentIndex]![prevToTest]! ? curr : prev;
  });
  return Option.some(farthestDir);
}

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(FILE_NAME);
  const directions = content.split("").filter(x => x && x != "\n");
  let prevChar = "r";
  let total = 0;
  for (let i = 0; i < directions.length; i++) {
    let currChar = directions[i] || "";
    let prevIndex = colorToIndexMap[prevChar];
    let currIndex = colorToIndexMap[currChar];
    if (prevIndex === undefined || currIndex === undefined) {
      throw new Error("WE GOT AN UNDEFINED");
    }
    total += distanceMatrix[prevIndex]![currIndex]!;
    prevChar = currChar;
  }
  console.log(total);
});

const program2 = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(FILE_NAME);
  const directions = content.split("").filter(x => x && x != "\n");
  const directionCountMap = directions.reduce((prev: Record<string, number>, curr: string) => { prev[curr] = (prev[curr] || 0) + 1; return prev; }, {});
  let prevChar = "r";
  let total = 0;
  for (let i = 0; i < directions.length; i++) {
    let currChar = getCurrentFarthestOnCountMap(prevChar, directionCountMap).valueOrUndefined || "";
    console.log(currChar);
    let prevIndex = colorToIndexMap[prevChar];
    let currIndex = colorToIndexMap[currChar];
    if (prevIndex === undefined || currIndex === undefined) {
      throw new Error("WE GOT AN UNDEFINED");
    }
    total += distanceMatrix[prevIndex]![currIndex]!;
    directionCountMap[currChar]!--;
    prevChar = currChar;
  }
  console.log(total);
});

BunRuntime.runMain(program2.pipe(Effect.provide(BunServices.layer)));
