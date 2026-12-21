// Longest palindromic substring length, one answer per input line.
//
// I/O contract (from the competition kit):
//   - The grader places a single test file at /input/<id>.in and expects
//     the answers at /output/<id>.out, using the same <id>.
//   - Stdin is closed and stdout is not the answer, so this program only
//     reads and writes files.
//   - Every input line ends with LF, including the last one. Splitting the
//     file contents on "\n" therefore leaves one empty piece after the
//     final LF; that piece is not a line and is dropped. Empty lines in
//     the middle of the file are real lines and get the answer 0.
//   - Characters are printable ASCII (spaces included), comparison is
//     case-sensitive, and every character counts.
//   - Output is one decimal integer per input line: the length of the
//     longest palindromic substring of that line.
//
// For local testing only, the input/output directories can be overridden
// with the INPUT_DIR and OUTPUT_DIR environment variables. The grader
// does not set them, so the defaults (/input and /output) are used there.
//
// Algorithm: Manacher's algorithm, O(n) time and O(n) space per line.
// A naive expand-around-every-centre scan is O(n^2) on repetitive input
// (for example a 5000-character line of the same letter), which is far
// too slow when there are many such lines. Manacher reuses radii that
// were already computed inside the rightmost palindrome found so far,
// so each character is examined only a constant number of times.

import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Length of the longest palindromic substring of `s`.
//
// Two radius arrays are computed:
//   odd[i]  = number of odd-length palindromes centred at i, i.e. the
//             longest one spans s[i - odd[i] + 1 .. i + odd[i] - 1]
//             and has length 2 * odd[i] - 1.
//   even[i] = number of even-length palindromes centred between i - 1
//             and i, i.e. the longest one spans
//             s[i - even[i] .. i + even[i] - 1] and has length
//             2 * even[i].
//
// While scanning left to right we remember the palindrome that reaches
// furthest right: it covers [left, right] (inclusive). For a new centre
// inside that span, the mirror centre's radius gives a starting radius
// for free (capped so it does not claim anything beyond `right`), and
// expansion only continues past the known region. That reuse is what
// makes the total work linear.
function longestPalindromeLength(s: string): number {
  const n = s.length;
  if (n === 0) {
    return 0;
  }

  let best = 1; // Any single character is a palindrome of length 1.

  // Odd-length palindromes.
  const odd: number[] = new Array(n).fill(0);
  let left = 0;
  let right = -1; // Current rightmost palindrome is s[left..right].
  for (let i = 0; i < n; i++) {
    // Mirror of i across the centre of [left, right].
    let radius = i > right ? 1 : Math.min(odd[left + right - i], right - i + 1);
    while (
      i - radius >= 0 &&
      i + radius < n &&
      s[i - radius] === s[i + radius]
    ) {
      radius++;
    }
    odd[i] = radius;
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
    const length = 2 * radius - 1;
    if (length > best) {
      best = length;
    }
  }

  // Even-length palindromes; centre sits between i - 1 and i.
  const even: number[] = new Array(n).fill(0);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    // Mirror of i across the centre of [left, right], shifted by one
    // because even centres fall between characters.
    let radius = i > right ? 0 : Math.min(even[left + right - i + 1], right - i + 1);
    while (
      i - radius - 1 >= 0 &&
      i + radius < n &&
      s[i - radius - 1] === s[i + radius]
    ) {
      radius++;
    }
    even[i] = radius;
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
    const length = 2 * radius;
    if (length > best) {
      best = length;
    }
  }

  return best;
}

function main(): void {
  const inputDir = process.env.INPUT_DIR ?? "/input";
  const outputDir = process.env.OUTPUT_DIR ?? "/output";

  // The input directory holds exactly one "<id>.in" file.
  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  if (inputName === undefined) {
    throw new Error(`no .in file found in ${inputDir}`);
  }
  const id = inputName.slice(0, -".in".length);

  const content = readFileSync(join(inputDir, inputName), "utf8");

  // Split into lines. A trailing LF produces a final empty piece that
  // is not a line, so drop exactly that one piece. An entirely empty
  // file contains no lines at all.
  let lines: string[];
  if (content.length === 0) {
    lines = [];
  } else {
    lines = content.split("\n");
    if (content.endsWith("\n")) {
      lines.pop();
    }
  }

  const answers = lines.map((line) => String(longestPalindromeLength(line)));

  mkdirSync(outputDir, { recursive: true });
  const output = answers.length === 0 ? "" : answers.join("\n") + "\n";
  writeFileSync(join(outputDir, `${id}.out`), output, "utf8");
}

main();
