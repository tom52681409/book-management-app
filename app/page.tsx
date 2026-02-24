"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type PublishYear = number | "";

type Book = {
  id: string;
  publishYear: PublishYear;
  titleZh: string;
  titleEn: string;
  author: string;
  translator: string;
  publisher: string;
  categoryLarge: string;
  categoryMedium: string;
  categorySmall: string;
  bookFormat: string;
  keyword1: string;
  keyword2: string;
  keyword3: string;
  keyword4: string;
  keyword5: string;
};

const STORAGE_KEY = "book-management-books-v1";

function createEmptyBook(): Omit<Book, "id"> {
  return {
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
  };
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

function safeParseJSON<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && inQuotes && next === '"') {
      currentField += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentField);
      currentField = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (currentField !== "" || currentRow.length > 0) {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      }
    } else {
      currentField += char;
    }
  }

  if (currentField !== "" || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

type CsvHeaderKey =
  | "publishYear"
  | "titleZh"
  | "titleEn"
  | "author"
  | "translator"
  | "publisher"
  | "categoryLarge"
  | "categoryMedium"
  | "categorySmall"
  | "bookFormat"
  | "keyword1"
  | "keyword2"
  | "keyword3"
  | "keyword4"
  | "keyword5";

const HEADER_ALIAS: Record<string, CsvHeaderKey> = {
  publishYear: "publishYear",
  year: "publishYear",
  年度: "publishYear",
  出版年度: "publishYear",
  titleZh: "titleZh",
  中文書名: "titleZh",
  書名: "titleZh",
  titleEn: "titleEn",
  英文書名: "titleEn",
  author: "author",
  作者: "author",
  translator: "translator",
  譯者: "translator",
  publisher: "publisher",
  出版社: "publisher",
  出版公司: "publisher",
  categoryLarge: "categoryLarge",
  大分類: "categoryLarge",
  categoryMedium: "categoryMedium",
  中分類: "categoryMedium",
  categorySmall: "categorySmall",
  小分類: "categorySmall",
  bookFormat: "bookFormat",
  型式: "bookFormat",
  書籍型式: "bookFormat",
  keyword1: "keyword1",
  keyword2: "keyword2",
  keyword3: "keyword3",
  keyword4: "keyword4",
  keyword5: "keyword5",
  關鍵字1: "keyword1",
  關鍵字2: "keyword2",
  關鍵字3: "keyword3",
  關鍵字4: "keyword4",
  關鍵字5: "keyword5",
};

type CsvImportResult = {
  imported: number;
  skipped: number;
  error?: string;
};

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState<Omit<Book, "id">>(createEmptyBook);
  const [csvResult, setCsvResult] = useState<CsvImportResult | null>(null);
  const [csvLoading, setCsvLoading] = useState(false);
  const [keywordFilter, setKeywordFilter] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = safeParseJSON<Book[]>(window.localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored)) {
      setBooks(stored);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const updateForm = useCallback(
    <K extends keyof Omit<Book, "id">>(field: K, value: Omit<Book, "id">[K]) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const year = form.publishYear === "" ? "" : Number(form.publishYear);

      if (year !== "" && (Number.isNaN(year) || year < 1000 || year > 2100)) {
        alert("出版年度請輸入 1000～2100 的數字，或留空。");
        return;
      }

      const hasBasicInfo =
        form.titleZh.trim() !== "" ||
        form.titleEn.trim() !== "" ||
        form.author.trim() !== "";

      if (!hasBasicInfo) {
        alert("至少需填寫 中文書名 / 英文書名 / 作者 其中一項。");
        return;
      }

      setBooks((prev) => [
        ...prev,
        {
          id: generateId(),
          ...form,
          publishYear: year,
        },
      ]);

      setForm(createEmptyBook());
    },
    [form]
  );

  const handleDeleteBook = useCallback((id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const handleClearAll = useCallback(() => {
    if (!window.confirm("確定要清除所有書籍資料嗎？這個動作無法復原。")) return;
    setBooks([]);
  }, []);

  const handleCsvImport = useCallback((file: File | null) => {
    if (!file) return;
    setCsvLoading(true);
    setCsvResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result ?? "");
      const rows = parseCsv(text);

      if (rows.length <= 1) {
        setCsvResult({
          imported: 0,
          skipped: 0,
          error: "CSV 內容不足（至少需要標題列與一筆資料）。",
        });
        setCsvLoading(false);
        return;
      }

      const [headerRow, ...dataRows] = rows;
      const headerMap: (CsvHeaderKey | null)[] = headerRow.map((raw) => {
        const trimmed = raw.trim();
        const key = HEADER_ALIAS[trimmed as keyof typeof HEADER_ALIAS];
        return key ?? null;
      });

      if (!headerMap.some((h) => h !== null)) {
        setCsvResult({
          imported: 0,
          skipped: dataRows.length,
          error: "CSV 標題列無法對應欄位，請確認欄位名稱。",
        });
        setCsvLoading(false);
        return;
      }

      let imported = 0;
      let skipped = 0;
      const newBooks: Book[] = [];

      for (const row of dataRows) {
        const base = createEmptyBook();

        headerMap.forEach((key, index) => {
          if (!key) return;
          const cell = row[index] ?? "";
          const trimmed = cell.trim();

          if (key === "publishYear") {
            if (trimmed === "") {
              base.publishYear = "";
            } else {
              const num = Number(trimmed);
              if (!Number.isNaN(num)) {
                base.publishYear = num;
              }
            }
          } else {
            (base as Record<string, string>)["" + key] = trimmed;
          }
        });

        const hasContent =
          base.titleZh ||
          base.titleEn ||
          base.author ||
          base.publisher ||
          base.keyword1 ||
          base.keyword2 ||
          base.keyword3 ||
          base.keyword4 ||
          base.keyword5;

        if (!hasContent) {
          skipped++;
          return;
        }

        newBooks.push({
          id: generateId(),
          ...base,
        });
        imported++;
      }

      setBooks((prev) => [...prev, ...newBooks]);
      setCsvResult({ imported, skipped });
      setCsvLoading(false);
    };

    reader.onerror = () => {
      setCsvResult({
        imported: 0,
        skipped: 0,
        error: "讀取 CSV 檔案時發生錯誤。",
      });
      setCsvLoading(false);
    };

    reader.readAsText(file, "utf-8");
  }, []);

  const keywordFilterOptions = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      [b.keyword1, b.keyword2, b.keyword3, b.keyword4, b.keyword5].forEach((k) => {
        const trimmed = (k ?? "").trim();
        if (trimmed) set.add(trimmed);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "zh-TW"));
  }, [books]);

  const filteredBooks = useMemo(() => {
    if (!keywordFilter.trim()) return books;
    const target = keywordFilter.trim();
    return books.filter((b) =>
      [b.keyword1, b.keyword2, b.keyword3, b.keyword4, b.keyword5].some(
        (k) => (k ?? "").trim() === target
      )
    );
  }, [books, keywordFilter]);

  return (
    <main className="w-full min-h-screen bg-slate-50">
      <div className="w-full min-w-0 px-4 md:px-8 py-6 space-y-6">
        <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">圖書管理系統</h1>
            <p className="text-sm text-slate-600 mt-1">
              支援 LocalStorage 永久儲存、CSV 匯入、即時列表檢視。
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm text-slate-600">
              共 <span className="font-semibold text-slate-900">{books.length}</span> 筆資料
            </span>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              清除全部
            </button>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-lg font-semibold text-slate-800">新增書籍</h2>
            <p className="text-xs text-slate-500">
              至少填寫「中文書名 / 英文書名 / 作者」其中一項即可新增。
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">出版年度</span>
                <input
                  type="number"
                  min={1000}
                  max={2100}
                  value={form.publishYear === "" ? "" : form.publishYear}
                  onChange={(e) =>
                    updateForm(
                      "publishYear",
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  placeholder="例：2024"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">書籍型式</span>
                <input
                  type="text"
                  value={form.bookFormat}
                  onChange={(e) => updateForm("bookFormat", e.target.value)}
                  placeholder="平裝、精裝、電子書…"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">中文書名</span>
                <input
                  type="text"
                  value={form.titleZh}
                  onChange={(e) => updateForm("titleZh", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">英文書名</span>
                <input
                  type="text"
                  value={form.titleEn}
                  onChange={(e) => updateForm("titleEn", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">作者</span>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => updateForm("author", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">譯者</span>
                <input
                  type="text"
                  value={form.translator}
                  onChange={(e) => updateForm("translator", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1 md:col-span-2">
                <span className="text-sm font-medium text-slate-700">出版公司</span>
                <input
                  type="text"
                  value={form.publisher}
                  onChange={(e) => updateForm("publisher", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">大分類</span>
                <input
                  type="text"
                  value={form.categoryLarge}
                  onChange={(e) => updateForm("categoryLarge", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">中分類</span>
                <input
                  type="text"
                  value={form.categoryMedium}
                  onChange={(e) => updateForm("categoryMedium", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">小分類</span>
                <input
                  type="text"
                  value={form.categorySmall}
                  onChange={(e) => updateForm("categorySmall", e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                />
              </label>

              {([1, 2, 3, 4, 5] as const).map((i) => (
                <label key={i} className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-slate-700">關鍵字 {i}</span>
                  <input
                    type="text"
                    value={
                      form[
                        `keyword${i}` as
                          | "keyword1"
                          | "keyword2"
                          | "keyword3"
                          | "keyword4"
                          | "keyword5"
                      ]
                    }
                    onChange={(e) =>
                      updateForm(
                        `keyword${i}` as
                          | "keyword1"
                          | "keyword2"
                          | "keyword3"
                          | "keyword4"
                          | "keyword5",
                        e.target.value
                      )
                    }
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500"
                  />
                </label>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/60"
              >
                加入列表
              </button>
            </div>
          </form>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-slate-800">CSV 匯入</h2>
              <span className="text-xs text-slate-500">支援 UTF-8、第一列為標題列</span>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p>可接受的標題名稱範例：</p>
              <ul className="list-disc list-inside space-y-1">
                <li>出版年度：publishYear / year / 出版年度 / 年度</li>
                <li>中文書名：titleZh / 中文書名，英文書名：titleEn / 英文書名</li>
                <li>作者：author / 作者，譯者：translator / 譯者，出版公司：publisher / 出版社</li>
                <li>大分類 / 中分類 / 小分類：categoryLarge / 中分類…</li>
                <li>關鍵字：keyword1～keyword5 / 關鍵字1～關鍵字5</li>
              </ul>
            </div>

            <div className="space-y-3">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <span>選擇 CSV 檔案</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  disabled={csvLoading}
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    handleCsvImport(file);
                    e.target.value = "";
                  }}
                  className="block text-xs text-slate-600 file:mr-2 file:rounded-md file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-100 cursor-pointer"
                />
              </label>

              {csvLoading && (
                <p className="text-xs text-amber-600">讀取中… 請稍候。</p>
              )}

              {csvResult && (
                <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 space-y-1">
                  {csvResult.error && (
                    <p className="text-red-600">錯誤：{csvResult.error}</p>
                  )}
                  <p>
                    成功匯入：<span className="font-semibold text-emerald-700">{csvResult.imported}</span> 筆
                  </p>
                  <p>
                    略過：<span className="font-semibold text-slate-700">{csvResult.skipped}</span> 筆
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-wrap items-center gap-3">
          <div className="text-sm font-medium text-slate-800">列表篩選</div>
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <span>依關鍵字：</span>
            <select
              value={keywordFilter}
              onChange={(e) => setKeywordFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-500/40 focus:border-slate-500 min-w-[160px]"
            >
              <option value="">（不篩選）</option>
              {keywordFilterOptions.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            {keywordFilter && (
              <button
                type="button"
                onClick={() => setKeywordFilter("")}
                className="text-xs text-slate-500 hover:text-slate-700 underline-offset-2 hover:underline"
              >
                清除篩選
              </button>
            )}
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800">書籍列表</h2>
            <span className="text-xs text-slate-500">
              顯示 <span className="font-semibold text-slate-900">{filteredBooks.length}</span> 筆（共 {books.length} 筆）
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-800 min-w-[1200px]">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-3 py-2 font-semibold">出版年度</th>
                  <th className="px-3 py-2 font-semibold">中文書名</th>
                  <th className="px-3 py-2 font-semibold">英文書名</th>
                  <th className="px-3 py-2 font-semibold">作者</th>
                  <th className="px-3 py-2 font-semibold">譯者</th>
                  <th className="px-3 py-2 font-semibold">出版公司</th>
                  <th className="px-3 py-2 font-semibold">大/中/小分類</th>
                  <th className="px-3 py-2 font-semibold">型式</th>
                  <th className="px-3 py-2 font-semibold">關鍵字 1–5</th>
                  <th className="px-3 py-2 font-semibold text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-slate-500">
                      尚無資料，請使用上方表單新增，或透過 CSV 匯入。
                    </td>
                  </tr>
                ) : (
                  filteredBooks.map((b) => (
                    <tr key={b.id} className="border-t border-slate-200 hover:bg-slate-50">
                      <td className="px-3 py-2">{b.publishYear || "—"}</td>
                      <td className="px-3 py-2">{b.titleZh || "—"}</td>
                      <td className="px-3 py-2">{b.titleEn || "—"}</td>
                      <td className="px-3 py-2">{b.author || "—"}</td>
                      <td className="px-3 py-2">{b.translator || "—"}</td>
                      <td className="px-3 py-2">{b.publisher || "—"}</td>
                      <td className="px-3 py-2">
                        {[b.categoryLarge, b.categoryMedium, b.categorySmall]
                          .filter(Boolean)
                          .join(" / ") || "—"}
                      </td>
                      <td className="px-3 py-2">{b.bookFormat || "—"}</td>
                      <td className="px-3 py-2">
                        {[b.keyword1, b.keyword2, b.keyword3, b.keyword4, b.keyword5]
                          .filter((k) => (k ?? "").trim() !== "")
                          .join(", ") || "—"}
                      </td>
                      <td className="px-3 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteBook(b.id)}
                          className="inline-flex items-center rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                        >
                          刪除
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
