export type TemplateId =
  | "garden"
  | "rose"
  | "classic"
  | "pearl"
  | "blue"
  | "velvet"
  | "lotus"
  | "minimal"
  | "sunset";
export type InvitationStatus = "draft" | "published";
export type TemplateCategory =
  | "Lãng mạn"
  | "Truyền thống"
  | "Thiên nhiên"
  | "Thanh lịch"
  | "Dễ thương"
  | "Hiện đại";
export interface Template {
  id: TemplateId;
  name: string;
  desc: string;
  category: TemplateCategory;
  style: TemplateId;
  symbol: string;
  photo: "left" | "center" | "right";
  badge?: string;
}
export interface InvitationFields {
  template: TemplateId;
  bride: string;
  groom: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  message: string;
  story: string;
  dress_code: string;
  photo_url: string;
}
export interface PublicInvitation extends InvitationFields {
  slug: string;
  status: InvitationStatus;
}
export interface InvitationRecord extends PublicInvitation {
  id: string;
  owner_id: string;
  created_at: string;
}
export type Attendance = "yes" | "no";
export interface RsvpRecord {
  id: string;
  invitation_id: string;
  name: string;
  attendance: Attendance;
  count: number;
  message: string;
  created_at: string;
}
export type SearchParams = Record<string, string | string[] | undefined>;
