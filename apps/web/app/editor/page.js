import Editor from './ui';
export default async function Page({searchParams}){const query=await searchParams;return <Editor initialTemplate={query.template} id={query.id}/>}
