"use client";

import { useState, useCallback } from "react";
import type { Book } from "@/lib/types";
import { emptyBook } from "@/lib/types";

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

export default function BookFormTable() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState(emptyBook());

  const updateForm = useCallback(
    (field: keyof Omit<Book, "id">, value: string | number) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const year =
        form.publishYear === "" ? "" : Number(form.publishYear);
      if (year !== "" && (isNaN(year) || year < 1000 || year > 2100)) return;
      setBooks((prev) => [
        ...prev,
        {
          id: generateId(),
          ...form,
          publishYear: year,
        },
      ]);
      setForm(emptyBook());
    },
    [form]
  );

  return (
    <div className="w-full min-w-0 px-6 py-6 space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">書籍管理</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold text-slate-700">新增書籍</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">出版年度</span>
            <input
              type="number"
              min={1000}
              max={2100}
              placeholder="例：2024"
              value={form.publishYear === "" ? "" : form.publishYear}
              onChange={(e) =>
                updateForm(
                  "publishYear",
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">書籍型式</span>
            <input
              type="text"
              placeholder="例：平裝、精裝、電子書"
              value={form.bookFormat}
              onChange={(e) => updateForm("bookFormat", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="text-sm font-medium text-slate-600">中文書名</span>
            <input
              type="text"
              value={form.titleZh}
              onChange={(e) => updateForm("titleZh", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="text-sm font-medium text-slate-600">英文書名</span>
            <input
              type="text"
              value={form.titleEn}
              onChange={(e) => updateForm("titleEn", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">作者</span>
            <input
              type="text"
              value={form.author}
              onChange={(e) => updateForm("author", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">譯者</span>
            <input
              type="text"
              value={form.translator}
              onChange={(e) => updateForm("translator", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className="text-sm font-medium text-slate-600">出版公司</span>
            <input
              type="text"
              value={form.publisher}
              onChange={(e) => updateForm("publisher", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">大分類</span>
            <input
              type="text"
              value={form.categoryLarge}
              onChange={(e) => updateForm("categoryLarge", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">中分類</span>
            <input
              type="text"
              value={form.categoryMedium}
              onChange={(e) => updateForm("categoryMedium", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-600">小分類</span>
            <input
              type="text"
              value={form.categorySmall}
              onChange={(e) => updateForm("categorySmall", e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
            />
          </label>
          {([1, 2, 3, 4, 5] as const).map((i) => (
            <label key={i} className="flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-600">
                關鍵字 {i}
              </span>
              <input
                type="text"
                value={form[`keyword${i}` as keyof typeof form]}
                onChange={(e) =>
                  updateForm(
                    `keyword${i}` as "keyword1" | "keyword2" | "keyword3" | "keyword4" | "keyword5",
                    e.target.value
                  )
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
              />
            </label>
          ))}
        </div>
        <button
          type="submit"
          className="mt-4 px-5 py-2.5 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors"
        >
          加入列表
        </button>
      </form>

      <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <h2 className="text-lg font-semibold text-slate-700 p-4 border-b border-slate-200">
          書籍列表（{books.length} 筆）
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-700">
            <thead className="bg-slate-100 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">出版年度</th>
                <th className="px-4 py-3">中文書名</th>
                <th className="px-4 py-3">英文書名</th>
                <th className="px-4 py-3">作者</th>
                <th className="px-4 py-3">譯者</th>
                <th className="px-4 py-3">出版公司</th>
                <th className="px-4 py-3">大/中/小分類</th>
                <th className="px-4 py-3">型式</th>
                <th className="px-4 py-3">關鍵字</th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    尚無資料，請從上方表單新增書籍。
                  </td>
                </tr>
              ) : (
                books.map((b) => (
                  <tr
                    key={b.id}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">{b.publishYear || "—"}</td>
                    <td className="px-4 py-3">{b.titleZh || "—"}</td>
                    <td className="px-4 py-3">{b.titleEn || "—"}</td>
                    <td className="px-4 py-3">{b.author || "—"}</td>
                    <td className="px-4 py-3">{b.translator || "—"}</td>
                    <td className="px-4 py-3">{b.publisher || "—"}</td>
                    <td className="px-4 py-3">
                      {[b.categoryLarge, b.categoryMedium, b.categorySmall]
                        .filter(Boolean)
                        .join(" / ") || "—"}
                    </td>
                    <td className="px-4 py-3">{b.bookFormat || "—"}</td>
                    <td className="px-4 py-3">
                      {[b.keyword1, b.keyword2, b.keyword3, b.keyword4, b.keyword5]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
