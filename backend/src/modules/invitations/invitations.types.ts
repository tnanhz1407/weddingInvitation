export const TEMPLATE_IDS = [
  "garden",
  "rose",
  "classic",
  "pearl",
  "blue",
  "velvet",
  "lotus",
  "minimal",
  "sunset",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];
export type InvitationStatus = "draft" | "published";
export type InvitationFields = {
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
};
export type PublicInvitation = InvitationFields & {
  slug: string;
  status: InvitationStatus;
};
export type InvitationRecord = PublicInvitation & {
  id: string;
  owner_id: string;
  created_at: string;
};
export type InvitationPatch = Partial<
  InvitationFields & Pick<InvitationRecord, "status">
>;
