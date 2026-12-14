/** The file operations that the converter needs. Replace it in tests or for other storage. */
export interface FileSystem {
  readText(filePath: string): Promise<string>;
  /** Write the file. Make the missing parent folders. */
  writeText(filePath: string, content: string): Promise<void>;
}
