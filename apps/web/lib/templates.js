export const templates=[
 {id:'garden',name:'Vườn hẹn ước',desc:'Xanh olive · thanh lịch',style:'garden',symbol:'❧'},
 {id:'rose',name:'Mùa hoa hồng',desc:'Hồng phấn · lãng mạn',style:'rose',symbol:'✿'},
 {id:'classic',name:'Ngày thành đôi',desc:'Đỏ rượu · truyền thống',style:'classic',symbol:'囍'}
];
export const sample={template:'garden',bride:'Minh Anh',groom:'Hoàng Nam',date:'2027-03-21',time:'11:00',venue:'The Garden',address:'Hà Nội, Việt Nam',message:'Thật hạnh phúc khi được cùng bạn chia sẻ khoảnh khắc chúng mình về chung một nhà.'};
export function displayDate(date){const [y,m,d]=(date||'').split('-');return y&&m&&d?d+'/'+m+'/'+y:'Chưa chọn ngày';}
