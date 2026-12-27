import PublicInvitation from './ui';
export default async function Page({params}){const {slug}=await params;return <PublicInvitation slug={slug}/>}
