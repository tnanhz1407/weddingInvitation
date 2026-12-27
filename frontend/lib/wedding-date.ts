const vietnamZone = "Asia/Ho_Chi_Minh";
function validCalendarDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const utc = new Date(date+"T00:00:00Z");
  return Number.isFinite(utc.getTime()) && utc.toISOString().slice(0, 10) === date;
}
export function weddingDateParts(date: string) {
  if (!validCalendarDate(date)) return null;
  const [year,month,day]=date.split("-");
  const weekday=new Intl.DateTimeFormat("vi-VN",{weekday:"long",timeZone:vietnamZone})
    .format(new Date(date+"T12:00:00+07:00"));
  return {day,month,year,weekday:weekday.charAt(0).toUpperCase()+weekday.slice(1)};
}
export function weddingCountdown(date:string,time:string,now=Date.now()):number[]|null{
  if(!validCalendarDate(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return null;
  const target=new Date(date+"T"+time+":00+07:00").getTime();
  if(!Number.isFinite(target))return null;
  const n=Math.max(0,Math.floor((target-now)/1000));
  return [Math.floor(n/86400),Math.floor((n%86400)/3600),Math.floor((n%3600)/60),n%60];
}
