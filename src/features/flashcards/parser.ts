export type Card = {
  id: string;
  chapterId: string;
  sourceNumber: number;
  question: string;
  answer: string;
  example: string;
  hint: string;
};
export type Chapter = { id: string; title: string };
export type Deck = {
  publication?: string;
  cloudBase?: string;
  changeId?: string;
  deleted?: boolean;
  revision?: number;
  stars?: string[];
  id: string;
  ownerKey: string;
  title: string;
  createdAt: string;
  chapters: Chapter[];
  cards: Card[];
};
type Field = "question" | "answer" | "example" | "hint";
type Issue = {
  chapterId: string;
  line: number;
  message: string;
  warning: boolean;
};

export function parseDeck(source: string, filename = "") {
  const lines = source.replace(/^\uFEFF/, "").split(/\r?\n/);
  const chapters: Chapter[] = [],
    cards: Card[] = [],
    issues: Issue[] = [];
  let title = "",
    chapter = { id: "pre", title: "Chưa phân chương" };
  let current: Card | undefined,
    field: Field = "question",
    start = 0;
  const seen = new Map<string, number>(),
    fields = new Set<Field>();
  const invalid = new Set<string>();
  function issue(line: number, message: string, warning = false) {
    issues.push({
      line,
      chapterId: chapter.id,
      message: (current ? "Câu " + current.sourceNumber + " · " : "") + message,
      warning,
    });
    if (current && !warning) invalid.add(current.id);
  }
  function finish() {
    if (!current) return;
    for (const key of fields) current[key] = current[key].trim();
    if (!current.question) issue(start, "Thiếu nội dung câu hỏi");
    if (!current.answer) issue(start, "Thiếu phần Trả lời");
    cards.push(current);
    current = undefined;
  }
  let options = "",
    hasKey = false;
  for (const [i, raw] of lines.entries()) {
    const n = i + 1,
      line = raw.trimStart();
    const plain = line.replaceAll("**", "");
    if (/^(?:#+\s*)?Đáp án\s*:?\s*(?:[A-D]\b|$|\|?\s*\d)/iu.test(plain))
      hasKey = true;
    const option = plain.match(/^([A-D])[.)]\s+/i)?.[1].toUpperCase();
    if (option && option === "ABCD"[options.length]) options += option;
    if (/^##\s+/u.test(line)) {
      finish();
      const name = line.slice(2).trim();
      if (/^Tài liệu (đối chiếu|tham khảo)$/iu.test(name)) break;
      chapter = { id: "chapter-" + n, title: name || "Chưa phân chương" };
      continue;
    }

    if (/^#\s+/.test(line)) {
      finish();
      title ||= line.slice(1).trim();
      continue;
    }
    const q = line.match(
      /^(?:\*\*)?Câu\s+([+-]?\d+)\\?[.:](?:\*\*)?\s*(.*)$/iu,
    );
    if (q) {
      finish();
      if (chapters.at(-1) !== chapter) chapters.push(chapter);
      start = n;
      const sourceNumber = Number(q[1]);
      current = {
        id: "card-" + n,
        chapterId: chapter.id,
        sourceNumber,
        question: q[2],
        answer: "",
        example: "",
        hint: "",
      };
      if (!Number.isSafeInteger(sourceNumber) || sourceNumber < 1)
        issue(n, "Số câu phải là số nguyên dương");
      const key = chapter.id + "/" + sourceNumber;
      if (seen.has(key)) issue(n, "Trùng số với dòng " + seen.get(key), true);
      else seen.set(key, n);
      fields.clear();
      fields.add("question");
      field = "question";
      continue;
    }
    if (/^(?:\*\*)?Câu\s+[^\s.:]+[.:](?:\*\*)?(?:\s|$)/iu.test(line)) {
      finish();
      issue(n, "Số câu phải là số nguyên dương");
      continue;
    }
    if (!current) continue;
    const label = line.match(
      /^(?:\*\*)?(Trả lời|Đáp án|Ví dụ|Mẹo):(?:\*\*)?\s*(.*)$/iu,
    );
    if (label) {
      field = /^mẹo$/iu.test(label[1])
        ? "hint"
        : /^ví dụ$/iu.test(label[1])
          ? "example"
          : "answer";
      if (fields.has(field)) issue(n, "Lặp nhãn " + label[1]);
      if (field !== "answer" && !fields.has("answer"))
        issue(n, "Cần có Trả lời trước " + label[1]);
      fields.add(field);
      current[field] = label[2];
    } else current[field] += "\n" + raw;
  }
  finish();
  const quiz = options === "ABCD" && hasKey;
  if (quiz) {
    issues.length = 0;
    issue(1, "Đây là đề A–D. Hãy dùng Nhập trắc nghiệm.");
  }
  const valid = quiz ? 0 : cards.length - invalid.size;
  if (!valid && !quiz) issue(1, "Không có thẻ hợp lệ");
  const validByChapter = new Map<string, number>();
  for (const c of cards) {
    if (!quiz && !invalid.has(c.id))
      validByChapter.set(
        c.chapterId,
        (validByChapter.get(c.chapterId) ?? 0) + 1,
      );
  }
  return {
    title: title || filename.replace(/\.md$/i, ""),
    chapters,
    cards,
    issues,
    valid,
    validByChapter,
    quiz,
  };
}
