const fs=require('node:fs')
const {execFileSync}=require('node:child_process')
process.chdir(__dirname)
const a=JSON.parse(fs.readFileSync('archive.json'))
const url=a.services[1].url
if(!url.startsWith('https://yandex.ru/maps/org/zashchita_pro_rf/111687432126/reviews/'))throw Error('URL')
const html=process.argv.includes('--fixture')?fs.readFileSync('1.tmp','utf8'):execFileSync(process.platform==='win32'?'curl.exe':'curl',['-fsSL','--max-time','35',url],{encoding:'utf8',maxBuffer:8000000})
const decode=t=>t.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').trim()
const fresh=[]
for(const part of html.split('itemProp="review"').slice(1)){
 const name=part.match(/itemProp="name"[^>]*>([^<]+)/)?.[1]
 const date=part.match(/itemProp="datePublished" content="([\d-]{10})/)?.[1]
 const rating=Number(part.match(/itemProp="ratingValue" content="([\d.]+)/)?.[1])
 const body=part.match(/itemProp="reviewBody"[\s\S]*?spoiler-view__text-container"[^>]*>([\s\S]*?)<\/span>/)?.[1]
 if(name&&date&&rating&&body)fresh.push({username:decode(name),message:decode(body),date_create:date.split('-').reverse().join('.'),rating,service:1})
}
if(!fresh.length)throw Error('Отзывы недоступны, архив сохранён')
const key=r=>r.message.trim().toLowerCase().replace(/\s+/g,' ')
const keys=new Set(fresh.map(key))
const reviews=fresh.concat(a.reviews.filter(r=>![1,15].includes(+r.service)||!keys.has(key(r))))
const archive={services:Object.fromEntries([1,2,3,13].map(k=>[k,{url:a.services[k].url}])),ratings:a.ratings,reviews:reviews.map(({username,message,date_create,rating,service})=>({username,message,date_create,rating,service}))}
fs.writeFileSync('next.json',JSON.stringify(archive,null,2))
execFileSync(process.execPath,['build.cjs','next.json'],{stdio:'inherit'})
fs.renameSync('next.json','archive.json')
console.log('Яндекс',fresh.length,'Архив',reviews.length)


