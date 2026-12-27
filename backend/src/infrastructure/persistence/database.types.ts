import type {
  InvitationRecord,
  InvitationPatch,
  PublicInvitation,
} from "../../modules/invitations/invitations.types.js";
import type { RsvpRecord, Attendance } from "../../modules/rsvp/rsvp.types.js";
export type Database = {
  public: {
    Tables: {
      invitations: {
        Row: InvitationRecord;
        Insert: InvitationRecord;
        Update: InvitationPatch;
        Relationships: [];
      };
      rsvps: {
        Row: RsvpRecord;
        Insert: RsvpRecord;
        Update: Partial<RsvpRecord>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_public_invitation: {
        Args: { p_slug: string };
        Returns: PublicInvitation | null;
      };
      submit_public_rsvp: {
        Args: {
          p_slug: string;
          p_name: string;
          p_attendance: Attendance;
          p_count: number;
          p_message: string;
        };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
