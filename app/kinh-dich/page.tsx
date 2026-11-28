'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HEXAGRAMS } from '@/lib/iching/data';
import classics from '@/lib/iching/data/vietnamese-classics.json';
import { SiteHeader } from '../site-header';
import { CastingForm, lineNames } from './casting-form';
import { read } from '@/lib/iching/reading';
import { relations } from '@/lib/iching/relations';
import type { Cast, Hexagram, Reading } from '@/lib/iching/types';
import { buildVietnameseReading } from '@/lib/iching/vietnamese';

const KEYWORDS: Record<string,string> = {
  'Creative':'Sáng tạo, chủ động','Receptive':'Tiếp nhận, thuận theo','Initial Difficulty':'Khởi đầu gian nan','Inexperience':'Non trẻ, cần học hỏi',
  'Waiting':'Chờ thời','Conflict':'Tranh chấp','The Army':'Kỷ luật, tổ chức','Union':'Gắn kết','Small Restraint':'Kiềm chế nhỏ','Conduct':'Cẩn trọng hành xử',
  'Peace':'Hài hòa, hanh thông','Stagnation':'Bế tắc','Fellowship':'Đồng lòng','Great Possession':'Thịnh vượng','Modesty':'Khiêm nhường','Enthusiasm':'Hứng khởi',
  'Following':'Thuận thời','Repair':'Sửa đổi','Approach':'Tiến gần','Contemplation':'Quan sát','Biting Through':'Giải quyết trở ngại','Adornment':'Tu dưỡng hình thức',
  'Disintegration':'Suy giảm','Return':'Trở lại','Innocence':'Chính trực','Great Taming':'Tích lũy sức mạnh','Nourishment':'Nuôi dưỡng','Great Exceeding':'Vượt ngưỡng',
  'The Abysmal':'Hiểm trở','The Clinging':'Sáng rõ','Influence':'Cảm ứng','Duration':'Bền lâu','Retreat':'Lui để giữ lực','Great Power':'Sức mạnh lớn',
  'Progress':'Tiến triển','Darkening of the Light':'Ánh sáng bị che','The Family':'Gia đạo','Opposition':'Khác biệt','Obstruction':'Trở ngại','Deliverance':'Tháo gỡ',
  'Decrease':'Giảm bớt','Increase':'Gia tăng','Breakthrough':'Đột phá','Coming to Meet':'Cuộc gặp bất ngờ','Gathering Together':'Tụ hội','Pushing Upward':'Đi lên từng bước',
  'Oppression':'Áp lực','The Well':'Nguồn lực bền vững','Revolution':'Cải cách','The Cauldron':'Chuyển hóa','Thunder':'Chấn động','Stillness':'Tĩnh tại',
  'Gradual Progress':'Tiến dần','Marriage':'Kết hợp','Abundance':'Sung túc','Wandering':'Dịch chuyển','Gentleness':'Mềm dẻo','Joy':'Niềm vui',
  'Dispersion':'Phân tán','Limitation':'Giới hạn','Sincerity':'Thành tín','Small Excess':'Điều chỉnh nhỏ','Completion':'Hoàn tất','Incompletion':'Chưa hoàn thành'
};
const TRIGRAM_NAMES = ['Càn', 'Đoài', 'Ly', 'Chấn', 'Tốn', 'Khảm', 'Cấn', 'Khôn'];
const localNames = new Map(classics.map(record => [record.id, record]));
const localName = (hexagram: Hexagram) => localNames.get(hexagram.id)?.name ?? hexagram.name;

function searchKey(value: string) {
 return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd').trim();
}

function readingGuide(reading: Reading) {
 const [first, second] = reading.lineNumbers;
 if (reading.special) return reading.special === 'yong9' ? 'Đọc lời Dụng Cửu của quẻ Càn.' : 'Đọc lời Dụng Lục của quẻ Khôn.';
 switch (reading.movingCount) {
  case 0: return 'Đọc lời quẻ chủ.';
  case 1: return `Đọc lời hào ${first} của quẻ chủ.`;
  case 2: return `Đọc lời hào ${first} và ${second} của quẻ chủ, lấy hào trên làm chính.`;
  case 3: return 'Đọc lời quẻ chủ và quẻ biến, lấy quẻ chủ làm chính.';
  case 4: return `Đọc lời hào tĩnh ${first} và ${second} của quẻ biến, lấy hào dưới làm chính.`;
  case 5: return `Đọc lời hào tĩnh ${first} của quẻ biến.`;
  default: return 'Đọc lời quẻ biến.';
 }
}

function ClassicalStudy({ hexagram }: { hexagram: Hexagram }) {
 const record = localNames.get(hexagram.id);
 return <div className="classical-study">
  {record && <p className="image-vi">{record.imageVi}</p>}
  <p className="classical-text"><strong>Lời quẻ</strong><br/><span lang="zh">{hexagram.guaCi}</span></p>
  {record && <>
   <p className="line-text"><strong>Thoán truyện</strong><br/><span lang="zh-Hans">{record.tuan}</span></p>
   <p className="line-text"><strong>Đại tượng</strong><br/><span lang="zh-Hans">{record.xiang}</span></p>
  </>}
  {hexagram.yaoCi.map((line, index) => <p className="line-text" key={index}>
   <strong>Hào {index + 1}</strong><br/><span lang="zh">{line}</span>
   {record && <><br/><small>Tiểu tượng · <span lang="zh-Hans">{record.lineImages[index]}</span></small></>}
  </p>)}
  {hexagram.yong && <p className="line-text"><strong>{hexagram.id === 1 ? 'Dụng Cửu' : 'Dụng Lục'}</strong><br/><span lang="zh">{hexagram.yong}</span></p>}
  {record && <p className="line-text"><a href={record.source}>Đối chiếu kinh văn trên Wikisource</a></p>}
 </div>;
}

function HexagramLines({hexagram,moving=[]}:{hexagram:Hexagram;moving?:number[]}) {
 return <div className="hex-symbols" role="img" aria-label={`Hình quẻ ${localName(hexagram)}${moving.length ? ', hào động ' + moving.map(i => i + 1).join(', ') : ''}`}>
  {[...hexagram.lines].reverse().map((line, index) => {
   const n = 5 - index;
   return <div className={'hex-line ' + (line ? 'yang' : 'yin') + (moving.includes(n) ? ' moving' : '')}
    key={n} title={'Hào ' + (n + 1) + (moving.includes(n) ? ' · hào động' : '')}>{line ? <i/> : null}</div>;
  })}
 </div>;
}
function HexagramCard({hexagram,label,moving=[],primary=false}:{hexagram:Hexagram;label:string;moving?:number[];primary?:boolean}) {
 return <article className={'hex-card '+(primary?'primary-hex':'')}>
  <span className="hex-number">{label} · QUẺ SỐ {hexagram.id}</span>
  <HexagramLines hexagram={hexagram} moving={moving}/>
  <h3>{localName(hexagram)}</h3>
  <div className="hex-meta"><span lang="zh">{hexagram.name}</span> · {KEYWORDS[hexagram.keyword]||hexagram.keyword}<br/>Thượng quái {TRIGRAM_NAMES[hexagram.upper - 1]} · Hạ quái {TRIGRAM_NAMES[hexagram.lower - 1]}</div>
  {moving.length>0?<div className="moving-list">{moving.map(n=><span className="moving-tag" key={n}>Hào {n+1} động</span>)}</div>:null}
 </article>;
}
export default function KinhDichPage() {
 const [question,setQuestion]=useState('');
 const [result,setResult]=useState<Cast|null>(null);
 const [castVersion,setCastVersion]=useState(0);
 const [search,setSearch]=useState('');
 const [selected,setSelected]=useState<Hexagram|null>(null);
 const catalogDetail = useRef<HTMLDivElement>(null);
 useEffect(()=>{ if (selected) catalogDetail.current?.focus(); },[selected]);
 const reading=useMemo(()=>result?read(result):null,[result]);
 const vietnamese=useMemo(()=>result&&reading?buildVietnameseReading(result,reading,question):null,[result,reading,question]);
 const related=useMemo(()=>result?relations(result.primary):null,[result]);
 const filtered=useMemo(()=>{
  const query=searchKey(search);
  return HEXAGRAMS.filter(h=>/^\d+$/.test(query)
   ? h.id === Number(query)
   : searchKey(`${localName(h)} ${h.name} ${h.pinyin} ${KEYWORDS[h.keyword] ?? h.keyword}`).includes(query));
 },[search]);
 const relatedEntries = related ? [
  { label: 'Quẻ hỗ', hexagram: related.nuclear },
  { label: 'Quẻ đối', hexagram: related.opposite },
  { label: 'Quẻ đảo', hexagram: related.inverse },
 ] : [];
 return <main className="shell iching-page">
  <SiteHeader page="kinh-dich"/>
  <section className="iching-hero">
   <h1>Kinh Dịch</h1>
   <p>Gieo quẻ, xem lời quẻ và tra cứu 64 quẻ Chu Dịch.</p>
   <nav className="iching-quick-nav" aria-label="Các mục Kinh Dịch">
    <a href="#lap-que">Lập quẻ</a>
    <a href="#thu-vien-que">Tra cứu 64 quẻ</a>
   </nav>
  </section>
  <section className="iching-panel" id="lap-que" aria-labelledby="lap-que-title">
   <div className="panel-title"><h2 id="lap-que-title">Lập quẻ</h2></div>
   <div className="iching-question"><label>Câu hỏi của bạn (tùy chọn)
    <input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ví dụ: Tôi cần cân nhắc gì về công việc mới?"/>
   </label></div>
   <CastingForm key={castVersion} onCast={setResult} onClear={()=>setResult(null)}/>
   <p role="status" className="iching-status">{result && `Đã lập quẻ ${result.primary.id} · ${localName(result.primary)}.`}</p>
  </section>
  {result&&reading?<section className="iching-panel" id="ket-qua-que">
   <div className="panel-title"><div><span className="kicker">BƯỚC 02 · KẾT QUẢ LẬP QUẺ</span><h2>{question.trim()||'Quẻ vừa gieo'}</h2></div><button className="outline" onClick={()=>{setResult(null);setCastVersion(version=>version+1);document.getElementById('lap-que-title')?.scrollIntoView();}}>Gieo lượt mới</button></div>
   <div className="coin-values">{result.values.map((v,i)=><div className="coin-value" key={i}><b>{v}</b><span>Hào {i+1} · {lineNames[v]}</span></div>)}</div>
   <div className="iching-results"><HexagramCard hexagram={result.primary} label="QUẺ CHỦ" moving={result.moving} primary/>{result.moving.length ? <HexagramCard hexagram={result.changed} label="QUẺ BIẾN"/> : <p className="no-change">Sáu hào đều tĩnh.</p>}</div>
   <div className="reading-box"><h4>Quy tắc đọc quẻ theo Chu Hy</h4><p>{readingGuide(reading)}</p><p>Số hào động: <strong>{reading.movingCount}</strong>{reading.lineNumbers.length?' · Hào được chọn: '+reading.lineNumbers.join(', '):''}</p>{reading.texts.map((t,i)=><p className="classical-text" key={i}><strong>{t.source==='primary'?'Bản quẻ':t.source==='changed'?'Biến quẻ':'Cả hai'}{t.type==='guaCi'?' · Quái từ':t.type==='yaoCi'?' · Hào '+t.line:' · Dụng từ'}:</strong> {t.text}</p>)}</div>
   {vietnamese?<section className="vi-reading" aria-label="Luận giải tiếng Việt">
    <div className="vi-reading-head"><span className="kicker">LUẬN GIẢI TIẾNG VIỆT · DỰA TRÊN BẢN QUẺ VÀ HÀO ĐỘNG</span><h3>Luận giải tập trung vào câu hỏi</h3><p>{vietnamese.questionNote}</p><span className="vi-topic">{vietnamese.topicLabel}</span></div>
    <div className="vi-answer"><small>TRẢ LỜI TRỌNG TÂM</small><p>{vietnamese.answer}</p></div>
    <div className="vi-reading-grid">
     <article><h4>Ý nghĩa tổng quát của bản quẻ</h4><p>{vietnamese.core}</p></article>
     <article><h4>Việc nên làm</h4><p>{vietnamese.action}</p></article>
     <article className="vi-caution"><h4>Điều cần thận trọng</h4><p>{vietnamese.caution}</p></article>
    </div>
    {vietnamese.movingInterpretations.length>0?<div className="vi-lines"><h4>Các hào được chọn theo quy tắc Chu Hy</h4>{vietnamese.movingInterpretations.map(item=><article key={item.source+item.hexagramName+item.line}>
      <b>{item.sourceLabel} · {localName(item.source === 'changed' ? result.changed : result.primary)} · Hào {item.line}</b><p><strong>{item.position}</strong> — {item.lineNature}</p>
      <p>{item.interpretation}</p><p><strong>Áp dụng cho câu hỏi:</strong> {item.topicAdvice}</p>
      <p><strong>Hướng hành động:</strong> {item.action}</p><p><strong>Điều cần tránh:</strong> {item.caution}</p>
      <small>Nguyên văn: {item.classical}</small><small>Đối chiếu bản dịch James Legge (1882): {item.english}</small>
     </article>)}</div>:<div className="vi-lines"><h4>Đọc quái từ theo quy tắc Chu Hy</h4>{vietnamese.sourceTexts.map((item,i)=><article key={i}>
      <b>{item.sourceLabel} · {item.type==="yong"?"Dụng từ đặc biệt": "Quái từ"}</b><p>{item.text}</p>{item.english?<small>Đối chiếu bản dịch James Legge (1882): {item.english}</small>:null}
     </article>)}</div>}
    <div className="vi-transition"><h4>Đối chiếu biến quẻ và các quan hệ</h4><p>{result.moving.length ? vietnamese.changedNote : 'Quẻ này có sáu hào tĩnh. Đọc lời quẻ chủ.'}</p><p>{vietnamese.nuclearNote}</p></div>
    <p className="vi-method">{vietnamese.sourceNote}</p>
   </section>:null}
   <h3 className="relation-heading">Các quan hệ của quẻ chủ</h3>
   <div className="relations-grid">{relatedEntries.map(({ label, hexagram })=><div className="relation-item" key={label}>
    <b>{label}</b><HexagramLines hexagram={hexagram}/><span>{localName(hexagram)} · số {hexagram.id}</span>
   </div>)}</div>
   <details className="classical-details"><summary>Xem kinh văn quẻ chủ</summary><ClassicalStudy hexagram={result.primary}/></details>
   {result.moving.length > 0 && <details className="classical-details"><summary>Xem kinh văn quẻ biến</summary><ClassicalStudy hexagram={result.changed}/></details>}
  </section>:null}
  <section className="iching-panel" id="thu-vien-que" aria-labelledby="thu-vien-title">
   <div className="panel-title"><h2 id="thu-vien-title">Thư viện 64 quẻ</h2></div>
   <label className="cast-method">Tìm quẻ
    <input className="hex-search" type="search" value={search} onChange={e=>{setSearch(e.target.value);setSelected(null);}}
     placeholder="Tên Việt, chữ Hán, pinyin, từ khóa hoặc số quẻ"/>
   </label>
   {selected && <div className="reading-box catalog-reading" tabIndex={-1} ref={catalogDetail} aria-label="Chi tiết quẻ">
    <button className="outline" type="button" onClick={()=>setSelected(null)}>Đóng quẻ đang xem</button>
    <HexagramCard hexagram={selected} label="TRA CỨU"/><ClassicalStudy hexagram={selected}/>
   </div>}
   {filtered.length ? <div className="hex-library">{filtered.map(h=><button type="button" key={h.id}
    aria-pressed={selected?.id === h.id} onClick={()=>setSelected(h)}>
     <b>{h.id}. {localName(h)}</b><small>{KEYWORDS[h.keyword] || h.keyword}</small>
   </button>)}</div> : <p role="status" className="cast-help">Không tìm thấy quẻ phù hợp.</p>}

  </section>
  <p className="iching-note">Kinh Dịch là hệ thống văn bản cổ truyền. Cổ văn được giữ nguyên chữ Hán; bản dịch đối chiếu tiếng Anh của James Legge (1882) thuộc phạm vi công cộng; phần diễn giải tiếng Việt là nội dung ứng dụng biên soạn riêng, không thay thế khảo chứng học thuật. Kết quả dùng để tham khảo và tự suy xét, không phải dự báo chắc chắn hay căn cứ duy nhất cho quyết định quan trọng.</p>
  <footer className="iching-footer"><b>TỬ VI 247</b> · <a href="/">Tử Vi</a> · <a href="/kinh-dich/">Kinh Dịch</a><br/>Engine tính quẻ dựa trên iching-kit (MIT); cổ văn Chu Dịch thuộc phạm vi công cộng; bản dịch đối chiếu James Legge (1882) thuộc phạm vi công cộng.<br/>Tên quẻ và tóm tắt tượng quẻ từ <a href="https://nhatnguyet.org/bang/64-que-kinh-dich">Nhật Nguyệt</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</footer>
 </main>;
}
