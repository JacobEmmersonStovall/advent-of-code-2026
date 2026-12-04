import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem } from "effect";
import { Argument, Command } from "effect/cli";

const POSSIBLE_CHARS = ["r", "o", "y", "g", "b", "v"];
const WILDCARD = "?";

const splitIntoLines = (content: string) => content.split("\n").filter(ele => ele);

const checkModuloValsMatch = (subsequenceLength: number, idx: number, barcode: string) => {
  let maxOneSet = new Set<string>([]);
  for (let i = idx; i < barcode.length; i += subsequenceLength) {
    if (maxOneSet.size > 1) {
      return false;
    }
    if (barcode[i] === WILDCARD) {
      continue;
    }
    maxOneSet.add(barcode[i]!);
  }
  return maxOneSet.size < 2;
}
const checkAllModuloValuesMatch = (subsequenceLength: number, barcode: string) => {
  for (let i = 0; i < subsequenceLength; i++) {
    if (!checkModuloValsMatch(subsequenceLength, i, barcode)) {
      return false;
    }
  }
  return true;
}
const getMinSequenceLength = (barcode: string) => {
  for (let len = 2; len <= barcode.length; len++) {
    if (checkAllModuloValuesMatch(len, barcode)) {
      return len;
    }
  }
  throw new Error(`No Sequence found ${barcode}`);
}

const program = ({ filename, isOneBarcode }: { filename: string, isOneBarcode: "yes" | "no" }) => Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(filename);
  let barcodes = splitIntoLines(content);
  if (isOneBarcode === "yes") {
    barcodes = [barcodes.join("")];
  }


  let total = 0;
  for (let i = 0; i < barcodes.length; i++) {
    let currentBarcode = barcodes[i] || "";
    if (POSSIBLE_CHARS.filter(ele => currentBarcode.indexOf(ele) >= 0).length < 2) {
      total += 1;
      continue;
    }
    total += getMinSequenceLength(currentBarcode);
  }

  console.log(total);
});

const program3Command = Command.make("program3", { filename: Argument.String("filename"), isOneBarcode: Argument.Literals("one", ["yes", "no"]) }, program);
Command.run(program3Command, { version: "1.0.0" }).pipe(Effect.provide(BunServices.layer), BunRuntime.runMain);
