const reserve = document.querySelector('#reserve');
if(reserve){
  let booked=false;
  reserve.onclick=()=>{
    booked=!booked;
    reserve.textContent=booked?'Cancel reservation':'Reserve seat';
    document.querySelector('#capacity').textContent=booked?'Seat reserved · 0 left':'1 seat left';
  };
}
const search=document.querySelector('.demo input');
if(search) search.oninput=()=>{
  const term=search.value.trim().toLowerCase();
  const items=[...document.querySelectorAll('#resources li')];
  items.forEach(item=>item.hidden=!item.textContent.toLowerCase().includes(term));
  const count=items.filter(item=>!item.hidden).length;
  document.querySelector('#matches').textContent=count?count+' resource'+(count===1?'':'s'):'No matches. Try “support” or “directory”.';
};
