/** The report JSON does not have the expected Mochawesome structure. */
export class ReportFormatError extends Error {
  override readonly name = 'ReportFormatError';
}
