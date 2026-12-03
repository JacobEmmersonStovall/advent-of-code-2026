import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Option } from "effect";
import { Argument, Command } from "effect/cli";

const splitIntoLines = (content: string) => content.split("\n").filter(ele => ele);
const getValueOnGrid = (grid: string[][], coord: [number, number]) => grid[coord[0]]?.[coord[1]] || "";
const isTree = (cell: string) => cell === "#";
const isSquare = (grid: string[][], topLeft: [number, number], topRight: [number, number]) => {
  if (topLeft[0] !== topRight[0]) {
    return false; // If not on same line, not normal square
  }
  if (!isTree(getValueOnGrid(grid, topLeft))) {
    return false;
  }
  if (!isTree(getValueOnGrid(grid, topRight))) {
    return false;
  }
  const sideDistance = topRight[1] - topLeft[1];
  if (!isTree(getValueOnGrid(grid, [topLeft[0] + sideDistance, topLeft[1]]))) {
    return false;
  }
  if (!isTree(getValueOnGrid(grid, [topRight[0] + sideDistance, topRight[1]]))) {
    return false;
  }
  return true;
}

const isRotatedSquare = (grid: string[][], topLeft: [number, number], topRight: [number, number]) => {
  if (topLeft[0] === topRight[0]) {
    return false; // If not on different line, not rotated square
  }
  if (!isTree(getValueOnGrid(grid, topLeft))) {
    return false;
  }
  if (!isTree(getValueOnGrid(grid, topRight))) {
    return false;
  }
  const distanceRight = topRight[1] - topLeft[1];
  const distanceDown = topRight[0] - topLeft[0];
  const bottomLeft: [number, number] = [topLeft[0] + distanceRight, topLeft[1] - distanceDown];
  const bottomRight: [number, number] = [topRight[0] + distanceRight, topRight[1] - distanceDown];
  if (!isTree(getValueOnGrid(grid, bottomLeft))) {
    return false;
  }
  if (!isTree(getValueOnGrid(grid, bottomRight))) {
    return false;
  }
  return true;
}

const program = ({ filename } : { filename: string }) => Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(filename);
  const grid = splitIntoLines(content).map(line => line.split(""));
  let normalSquareCount = 0;
  let rotatedSquareCount = 0;
  for (let lineNum = 0; lineNum < grid.length; lineNum++) {
    for (let lineCol = 0; lineCol < grid[lineNum]!.length; lineCol++) {
      if (!isTree(getValueOnGrid(grid, [lineNum, lineCol]))) {
        continue; // top left is not tree
      }
      for (let rightLineNum = lineNum; rightLineNum < grid.length; rightLineNum++){
        for (let rightLineCol = lineCol + 1; rightLineCol < grid[lineNum]!.length; rightLineCol++) {
          if (isSquare(grid, [lineNum, lineCol], [rightLineNum, rightLineCol])) {
            normalSquareCount++;
          }
          if (isRotatedSquare(grid, [lineNum, lineCol], [rightLineNum, rightLineCol])) {
            rotatedSquareCount++;
          }
        }
      }
    }
  }

  console.log(`Normal Square Count: ${normalSquareCount}`);
  console.log(`Rotated Square Count: ${rotatedSquareCount}`);
  console.log(`Total Square Count: ${normalSquareCount + rotatedSquareCount}`);
})


const program3Command = Command.make("program3", { filename: Argument.String("filename") }, program);
Command.run(program3Command, { version: "1.0.0" }).pipe(Effect.provide(BunServices.layer), BunRuntime.runMain);
