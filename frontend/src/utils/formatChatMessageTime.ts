import dayjs from "dayjs";
import "dayjs/locale/fa";

export const formatChatMessageTime = (
  rawDate: string | Date | undefined | null,
  locale = "fa",
): string => {
  if (!rawDate) return "";


  const d = dayjs(rawDate).locale(locale || "fa");
  if (!d.isValid()) return "";

  const now = dayjs();
  const isToday = d.isSame(now, "day");
  const isYesterday = d.isSame(now.subtract(1, "day"), "day");

  if (isToday) {
    return d.format("HH:mm");
  }

  if (isYesterday) {
    return `دیروز ${d.format("HH:mm")}`;
  }

  if (d.isSame(now, "year")) {
    return d.format("D MMM HH:mm");
  }

  return d.format("YYYY/MM/DD HH:mm");
};
