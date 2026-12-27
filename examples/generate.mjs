import {sample} from "../src/sample.mjs";
import {stringifyCSV} from "../src/model.mjs";
process.stdout.write(stringifyCSV(sample().headers,sample().rows));
