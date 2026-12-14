/** An input file (report or template) cannot be read. */
export class InputFileError extends Error {
  override readonly name = 'InputFileError';
}
