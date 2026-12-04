import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem } from "effect";
import { Argument, Command } from "effect/cli";

const POSSIBLE_CHARS = ["r", "o", "y", "g", "b", "v"];
const WILDCARD = "?";

const splitIntoLines = (content: string) => content.split("\n").filter(ele => ele);
const areStringsEqual = (a: string, b: string) => {
  if (a.length != b.length) { return false; }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i] && a[i] !== WILDCARD && b[i] !== WILDCARD) {
      return false;
    }
  }
  return true;
}
const testIfCanPrint = (barcode: string, subsequence: string) => {
  const repeatedSubSequence = subsequence.repeat(Math.ceil(barcode.length / subsequence.length));
  return areStringsEqual(barcode, repeatedSubSequence.substring(0, barcode.length));
}
const generateAllSubStringsOfLength = (allowedChars: string[], barcode: string, length: number) => {
  let generatedStrings: string[] = [""];
  for (let i = 0; i < length; i++) {
    if (barcode[i] === WILDCARD) {
      generatedStrings = generatedStrings.map(ele => allowedChars.map(ch => ele + ch)).flat();
    }
    else {
      generatedStrings = generatedStrings.map(ele => ele + barcode[i]);
    }
  }
  return generatedStrings;
}
const createAllowedCharsArray = (barcode: string) => POSSIBLE_CHARS.filter(ele => barcode.indexOf(ele) >= 0);
const getMinSequenceLength = (barcode: string, allowedChars: string[]) => {
  for (let len = 2; len <= barcode.length; len++) {
    const subsequences = generateAllSubStringsOfLength(allowedChars, barcode, len);
    for (let i = 0; i < subsequences.length; i++){
      if (testIfCanPrint(barcode, subsequences[i]!)) {
        return len;
      }
    }
  }
  throw new Error(`No Sequence found ${barcode} ${allowedChars}`);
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
    let allowedChars = createAllowedCharsArray(currentBarcode);
    if (allowedChars.length < 2) {
      total += 1;
      continue;
    }
    total += getMinSequenceLength(currentBarcode, allowedChars);
  }

  console.log(total);
});

const program3Command = Command.make("program3", { filename: Argument.String("filename"), isOneBarcode: Argument.Literals("one", ["yes", "no"]) }, program);
Command.run(program3Command, { version: "1.0.0" }).pipe(Effect.provide(BunServices.layer), BunRuntime.runMain);
