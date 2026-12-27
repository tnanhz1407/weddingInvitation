import Editor from "./ui";
import type { SearchParams } from "../../types/invitation";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const query = await searchParams;
  return (
    <Editor
      initialTemplate={
        typeof query.template === "string" ? query.template : undefined
      }
      id={typeof query.id === "string" ? query.id : undefined}
    />
  );
}
