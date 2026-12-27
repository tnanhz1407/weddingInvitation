import type {
  Template,
  InvitationFields,
  TemplateId,
} from "../types/invitation";
export const templates: Template[] = [
  {
    id: "garden",
    name: "Vườn hẹn ước",
    desc: "Xanh sage · dịu dàng",
    category: "Thiên nhiên",
    style: "garden",
    symbol: "❧",
    photo: "left",
    badge: "Nổi bật",
  },
  {
    id: "rose",
    name: "Lời hứa hồng",
    desc: "Hồng phấn · ngọt ngào",
    category: "Lãng mạn",
    style: "rose",
    symbol: "✿",
    photo: "center",
    badge: "Mới",
  },
  {
    id: "classic",
    name: "Hỷ duyên",
    desc: "Đỏ son · truyền thống",
    category: "Truyền thống",
    style: "classic",
    symbol: "囍",
    photo: "right",
    badge: "Nổi bật",
  },
  {
    id: "pearl",
    name: "Ngọc nguyệt",
    desc: "Trắng ngà · thanh khiết",
    category: "Thanh lịch",
    style: "pearl",
    symbol: "✦",
    photo: "center",
  },
  {
    id: "blue",
    name: "Trời xanh",
    desc: "Lam khói · tinh tế",
    category: "Hiện đại",
    style: "blue",
    symbol: "✧",
    photo: "left",
  },
  {
    id: "velvet",
    name: "Dạ tiệc nhung",
    desc: "Burgundy · sang trọng",
    category: "Lãng mạn",
    style: "velvet",
    symbol: "❦",
    photo: "center",
  },
  {
    id: "lotus",
    name: "Sen ngày vui",
    desc: "Xanh ngọc · Việt Nam",
    category: "Truyền thống",
    style: "lotus",
    symbol: "✿",
    photo: "right",
  },
  {
    id: "minimal",
    name: "Một đời yêu",
    desc: "Đen trắng · tối giản",
    category: "Hiện đại",
    style: "minimal",
    symbol: "♡",
    photo: "center",
  },
  {
    id: "sunset",
    name: "Hoàng hôn và em",
    desc: "Cam đào · đáng yêu",
    category: "Dễ thương",
    style: "sunset",
    symbol: "❋",
    photo: "left",
  },
];
export const categories = [
  "Tất cả",
  "Lãng mạn",
  "Truyền thống",
  "Thiên nhiên",
  "Thanh lịch",
  "Dễ thương",
  "Hiện đại",
];
export const sample: InvitationFields = {
  template: "garden",
  bride: "Minh Anh",
  groom: "Hoàng Nam",
  date: "2027-03-21",
  time: "11:00",
  venue: "The Garden",
  address: "Hà Nội, Việt Nam",
  message:
    "Thật hạnh phúc khi được cùng bạn chia sẻ khoảnh khắc chúng mình về chung một nhà.",
  story:
    "Từ những cuộc hẹn đầu tiên đến lời hứa bên nhau trọn đời, mỗi ngày đều là một món quà. Chúng mình mong được cùng bạn viết tiếp chương mới này.",
  dress_code: "Trắng kem, hồng nhạt",
  photo_url: "",
};
export const displayDate = (date: string) => {
  const [y, m, d] = (date || "").split("-");
  return y && m && d ? d + "/" + m + "/" + y : "Chưa chọn ngày";
};
export function filterTemplates(category: string, query = "") {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .toLowerCase();
  const q = normalize(query.trim());
  return templates.filter(
    (t) =>
      (!category || category === "Tất cả" || t.category === category) &&
      (!q || normalize(t.name + " " + t.desc + " " + t.category).includes(q)),
  );
}

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === "string" && templates.some((t) => t.id === value);
}
