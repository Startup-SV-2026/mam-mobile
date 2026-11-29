import type { Lesson } from "../types/course";

/**
 * Lấy ra 1 câu đúc kết cốt lõi sâu sắc nhất của bài học.
 * Đã qua proofread để đảm bảo từ ngữ giản dị, truyền cảm hứng và đánh trúng tâm lý.
 */
export function getLessonOneSentence(lesson: Lesson): string {
  if (lesson.oneSentence && lesson.oneSentence.trim().length > 0) {
    return lesson.oneSentence.trim();
  }

  // Fallback: Nếu có trích dẫn mở đầu
  if (lesson.openingQuote?.text) {
    return lesson.openingQuote.text.trim();
  }

  // Fallback: Tìm câu then chốt đầu tiên trong body trang 1
  const firstPage = lesson.pages[0];
  if (firstPage?.takeaway && firstPage.takeaway.length > 15) {
    return firstPage.takeaway.trim();
  }

  if (firstPage?.body) {
    const lines = firstPage.body.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    // Tìm dòng không phải câu hỏi và có ý nghĩa đúc kết
    const strongLine = lines.find((l) => l.length > 20 && !l.endsWith("?"));
    if (strongLine) {
      return strongLine.replace(/\*\*/g, "").replace(/_/g, "");
    }
  }

  // Fallback từ objective hoặc title
  if (lesson.objective && lesson.objective.length > 15) {
    return lesson.objective.trim();
  }

  return `Hiểu sâu sắc và nắm vững bản chất của “${lesson.title}” chỉ trong vài phút.`;
}

/**
 * Lấy danh sách 3-4 ý chính / đúc kết then chốt nhất của bài học.
 * Văn phong thực tế, dễ hiểu, dễ áp dụng.
 */
export function getLessonTakeaways(lesson: Lesson): string[] {
  if (lesson.takeaways && lesson.takeaways.length > 0) {
    return lesson.takeaways.filter((t) => t.trim().length > 0);
  }

  // Fallback: Thu thập takeaway từ từng slide của bài học
  const pageTakeaways = lesson.pages
    .map((p) => p.takeaway?.trim())
    .filter((t): t is string => Boolean(t && t.length > 5));

  if (pageTakeaways.length >= 2) {
    return pageTakeaways;
  }

  // Fallback: Sinh từ các trang nội dung
  const fallbackList: string[] = [];
  lesson.pages.forEach((p, idx) => {
    if (p.takeaway) {
      fallbackList.push(p.takeaway);
    } else if (p.title) {
      fallbackList.push(`${p.title}: Nắm vững nguyên lý và liên hệ vào thực tiễn.`);
    }
  });

  if (fallbackList.length === 0) {
    fallbackList.push(
      "Nắm bắt bản chất cốt lõi thay vì học vẹt lý thuyết.",
      "Quan sát các ví dụ thực tế xung quanh để ghi nhớ tự nhiên.",
      "Thực hành kiểm tra nhanh để củng cố phản xạ tư duy."
    );
  }

  return fallbackList;
}
