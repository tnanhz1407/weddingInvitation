export type Attendance = "yes" | "no";
export type RsvpInput = {
  name: string;
  attendance: Attendance;
  count: number;
  message: string;
};
export type RsvpRecord = RsvpInput & {
  id: string;
  invitation_id: string;
  created_at: string;
};
