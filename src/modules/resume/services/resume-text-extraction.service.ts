import path from 'node:path';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import { HttpError } from '../../../common/http-error.js';
import { httpStatus } from '../../../common/http-status.js';

const cleanText = (value: string): string =>
  value
    .replace(/\u0000/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const extractPrintableText = (buffer: Buffer): string => {
  const text = buffer
    .toString('latin1')
    .replace(/[^\x20-\x7E\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ');

  return cleanText(text);
};

export class ResumeTextExtractionService {
  async extractText(file: Express.Multer.File): Promise<string> {
    const extension = path.extname(file.originalname).toLowerCase();

    try {
      if (file.mimetype === 'application/pdf' || extension === '.pdf') {
        const parser = new PDFParse({ data: file.buffer });

        try {
          const result = await parser.getText();
          return this.requireUsableText(cleanText(result.text));
        } finally {
          await parser.destroy();
        }
      }

      if (
        file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        extension === '.docx'
      ) {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        return this.requireUsableText(cleanText(result.value));
      }

      if (file.mimetype === 'application/msword' || extension === '.doc') {
        return this.requireUsableText(extractPrintableText(file.buffer));
      }
    } catch (error) {
      if (error instanceof HttpError) {
        throw error;
      }
    }

    throw new HttpError(
      httpStatus.UNPROCESSABLE_ENTITY,
      'RESUME_TEXT_EXTRACTION_FAILED',
      'Could not extract enough readable text from the resume.',
    );
  }

  private requireUsableText(text: string): string {
    if (text.length < 50) {
      throw new HttpError(
        httpStatus.UNPROCESSABLE_ENTITY,
        'RESUME_TEXT_TOO_SHORT',
        'Resume text extraction produced too little readable text.',
      );
    }

    return text.slice(0, 30000);
  }
}
