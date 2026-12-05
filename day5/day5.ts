import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem } from "effect";
import { Argument, Command } from "effect/cli";

type OPS = "APPEND" | "MULTIPLY" | "DIVIDE_AND_FLOOR" | "REPLACE_ALL" | "OCT" | "BKSP";
type Button = {
  op: OPS;
  a?: string;
  b?: string;
};


const executeMultiply = (currentValue: string, a: string) => (parseInt(currentValue, 10) * parseInt(a, 10)).toString();
const executeDivideAndFloor = (currentValue: string, a: string) => Math.floor(parseInt(currentValue, 10) / parseInt(a, 10)).toString();
const executeReplaceAll = (currentValue: string, a: string, b: string) => currentValue.replaceAll(a, b);
const executeOctal = (currentValue: string) => parseInt(currentValue, 10).toString(8);
const executeBackspace = (currentValue: string) => {
  const result = currentValue.substring(0, currentValue.length - 1);
  if (result === "") {
    return "0";
  }
  return result;
};
const executeAppend = (currentValue: string, a: string) => {
  if (currentValue === "0") {
    return a;
  }
  return currentValue + a;
};

const executeButtonAction = (currentValue: string, button: Button) => {
  switch (button.op) {
    case "MULTIPLY":
      return executeMultiply(currentValue, button.a!);
    case "DIVIDE_AND_FLOOR":
      return executeDivideAndFloor(currentValue, button.a!);
    case "REPLACE_ALL":
      return executeReplaceAll(currentValue, button.a!, button.b!);
    case "APPEND":
      return executeAppend(currentValue, button.a!);
    case "BKSP":
      return executeBackspace(currentValue);
    case "OCT":
      return executeOctal(currentValue);
    default:
      throw new Error("Unknown Button Action");
  }
}
const parseButton = (buttonString: string) : Button => {
  if (buttonString === "bksp") {
    return { op: "BKSP" };
  }
  if (buttonString === "oct") {
    return { op: "OCT" };
  }
  if (buttonString.indexOf("->") >= 0) {
    const parts = buttonString.split("->");
    return { op: "REPLACE_ALL", a: parts[0], b: parts[1] };
  }
  if (buttonString.startsWith("/")) {
    return { op: "DIVIDE_AND_FLOOR", a: buttonString.substring(1) }
  }
  if (buttonString.startsWith("*")) {
    return { op: "MULTIPLY", a: buttonString.substring(1) }
  }
  return { op: "APPEND", a: buttonString };
}

const getAllButtonCommands = (inputString: string) => {
  // My compiler teachers from a decade ago would be ashamed of this
  // tokenizer but I know input is good so...
  const noWhiteSpace = inputString.replaceAll(/\s/g, '');
  const buttonsWithoutBraces = noWhiteSpace.split("[").filter(ele => ele).map(ele => ele.replace("]", ""));
  const buttons: Button[] = [];
  for (let i = 0; i < buttonsWithoutBraces.length; i++) {
    buttons.push(parseButton(buttonsWithoutBraces[i]!));
  }
  return buttons;
}

const getAllNumbersFromSingleButtonPress = (values: Set<string>, buttons: Button[]) => {
  const outputValues = new Set<string>(["0"]);
  const valArray = values.keys().toArray();
  for (let i = 0; i < valArray.length; i++){
    const currentValue = valArray[i]!;
    for (let j = 0; j < buttons.length; j++) {
      outputValues.add(executeButtonAction(currentValue, buttons[j]!));
    }
  }
  return outputValues;
}

const findAllNumbersPossible = (buttons: Button[]) => {
  let queue: string[] = ["0"];
  let complete = new Set<string>();

  while (queue.length > 0) {
    const currentVal = queue.pop();
    for (let i = 0; i < buttons.length; i++) {
      const resultingValue = executeButtonAction(currentVal!, buttons[i]!);
      if (resultingValue.length <= 4 && !complete.has(resultingValue)) {
        queue.push(resultingValue);
      }
    }
    complete.add(currentVal!);
  }
  return complete;
}

const program = ({ filename }: { filename: string }) => Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(filename);
  const buttons = getAllButtonCommands(content);
  let setOfVals = new Set<string>(["0"]);
  for (let i = 0; i < 3; i++) {
    setOfVals = getAllNumbersFromSingleButtonPress(setOfVals, buttons);
    console.log(setOfVals);
  }
  console.log(setOfVals.keys().toArray().reduce((prev, current) => prev + parseInt(current, 10), 0));
});

const programPart2 = ({ filename }: { filename: string }) => Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const content = yield* fs.readFileString(filename);
  const buttons = getAllButtonCommands(content);
  const setOfVals = findAllNumbersPossible(buttons);

  console.log(setOfVals.keys().toArray().reduce((prev, current) => prev + parseInt(current, 10), 0));
});



const program5Command = Command.make("program5", { filename: Argument.String("filename") }, programPart2);
Command.run(program5Command, { version: "1.0.0" }).pipe(Effect.provide(BunServices.layer), BunRuntime.runMain);
