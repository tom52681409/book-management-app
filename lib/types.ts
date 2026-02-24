/**
 * 書籍資料模型
 */
export interface Book {
  id: string;
  /** 出版年度（可為空） */
  publishYear: number | "";
  /** 中文書名 */
  titleZh: string;
  /** 英文書名 */
  titleEn: string;
  /** 作者 */
  author: string;
  /** 譯者 */
  translator: string;
  /** 出版公司 */
  publisher: string;
  /** 大分類 */
  categoryLarge: string;
  /** 中分類 */
  categoryMedium: string;
  /** 小分類 */
  categorySmall: string;
  /** 書籍型式（如：平裝、精裝、電子書等） */
  bookFormat: string;
  /** 關鍵字 1～5 */
  keyword1: string;
  keyword2: string;
  keyword3: string;
  keyword4: string;
  keyword5: string;
}

export const emptyBook = (): Omit<Book, "id"> => ({
  publishYear: "",
  titleZh: "",
  titleEn: "",
  author: "",
  translator: "",
  publisher: "",
  categoryLarge: "",
  categoryMedium: "",
  categorySmall: "",
  bookFormat: "",
  keyword1: "",
  keyword2: "",
  keyword3: "",
  keyword4: "",
  keyword5: "",
});
