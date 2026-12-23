const fs=require('node:fs')
const a=JSON.parse(fs.readFileSync(process.argv[2]||'archive.json'))
if(a.isTestReviews||!a.reviews.length)throw Error('Нет реальных отзывов')
const sites={1:'Яндекс Карты',3:'2ГИС',13:'Авито',2:'Google Карты'}
const links=Object.fromEntries(Object.keys(sites).map(k=>{
 const u=new URL(a.services[k].url)
 if(u.protocol!=='https:'||!['yandex.ru','2gis.ru','www.google.com','www.avito.ru'].includes(u.hostname))throw Error('Источник')
 return [k,u.href]
}))
const seen=new Set(),rows=[]
for(const r of a.reviews){
 const k=r.service==15?1:r.service
 const text=r.message?.trim(), key=k+' '+text?.toLowerCase().replace(/\s+/g,' ')
 if(!sites[k]||!text||seen.has(key)||![4,5].includes(+r.rating))continue
 seen.add(key)
 rows.push({k,name:r.username||'Покупатель',date:r.date_create,text,stars:+r.rating})
}
if(!rows.length)throw Error('Пустая выборка')
rows.sort((a,b)=>b.date.split('.').reverse().join('').localeCompare(a.date.split('.').reverse().join('')))
const data={sites,links,rows,rating:(rows.reduce((s,r)=>s+r.stars,0)/rows.length).toFixed(1)}
const html=fs.readFileSync('template.html','utf8').replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync('preview.html',html)
console.log(rows.length,rows[0].date, new Set(rows.map(r=>sites[r.k])))

