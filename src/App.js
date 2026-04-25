import { useState } from "react";

const DEF={mpg:3.5,price:155,days:22,veh:120000,stay:5000,labor:18000,warn:10,target:20};
const fmt=n=>Math.round(n).toLocaleString("ja-JP");
const fmtP=n=>n.toFixed(1)+"%";
function calcCost(km,toll,sN,oth,c){
  const fuel=km>0?(km/c.mpg)*c.price:0;
  const stayAmt=sN*c.stay;
  const days=Math.max(1,sN+1);
  const fix=(c.veh/c.days)*days;
  const lab=c.labor*days;
  return{fuel,toll,stayAmt,oth,fix,lab,total:fuel+toll+stayAmt+oth+fix+lab};
}
function fareFor(cost,pct){return pct>=100?Infinity:cost/(1-pct/100);}

export default function App(){
  const[cfg,setCfg]=useState(DEF);
  const[km,setKm]=useState("");
  const[toll,setToll]=useState("");
  const[sN,setSN]=useState(0);
  const[oth,setOth]=useState("");
  const[fare,setFare]=useState("");
  const[showS,setShowS]=useState(false);
  const[sc,setSc]=useState(DEF);
  const[showBd,setShowBd]=useState(false);

  const KM=parseFloat(km)||0,TL=parseFloat(toll)||0,OT=parseFloat(oth)||0,FR=parseFloat(fare)||0;
  const hasInput=KM>0||TL>0||sN>0;
  const c=hasInput?calcCost(KM,TL,sN,OT,cfg):null;
  const BE=c?Math.ceil(c.total):null;
  const TG=c?Math.ceil(fareFor(c.total,cfg.target)):null;
  const TGnoToll=c?Math.ceil(fareFor(c.total-TL,cfg.target)):null;
  const perKm=(c&&KM>0)?Math.ceil(TG/KM):null;
  const profit=(c&&FR>0)?FR-c.total:null;
  const margin=(profit!==null&&FR>0)?profit/FR*100:null;

  const judgement=!c||profit===null?null
    :profit<0?{cl:"red",icon:"✕",text:"赤字案件"}
    :margin<cfg.warn?{cl:"red",icon:"▲",text:"利益率が低い"}
    :margin<cfg.target?{cl:"amber",icon:"△",text:"目標未達"}
    :{cl:"green",icon:"◎",text:"受注OK"};
  const jColors={green:{bg:"#E8F5E9",bd:"#2E7D32",tx:"#1B5E20"},amber:{bg:"#FFF3E0",bd:"#F57C00",tx:"#E65100"},red:{bg:"#FFEBEE",bd:"#C62828",tx:"#B71C1C"}};
  const jc=judgement?jColors[judgement.cl]:null;

  const inp={width:"100%",border:"1.5px solid #CFD8DC",borderRadius:8,padding:"10px 12px",fontSize:16,background:"#fff",color:"#212121",outline:"none"};
  const lbl={fontSize:12,fontWeight:600,color:"#424242",marginBottom:4,display:"block"};
  const card={background:"#fff",borderRadius:12,boxShadow:"0 2px 8px rgba(0,0,0,.1)",margin:"10px 10px 0",padding:14};

  const maxBar=TG?TG*1.5:1;
  const beP=TG?Math.min(95,BE/maxBar*100):33;
  const tgP=TG?Math.min(95,TG/maxBar*100):66;
  const frP=(FR>0&&TG)?Math.min(95,Math.max(2,FR/maxBar*100)):null;

  return(
    <div style={{fontFamily:"-apple-system,BlinkMacSystemFont,'Hiragino Sans',sans-serif",background:"#F0F4F8",minHeight:"100vh",paddingBottom:32}}>

      {/* Header */}
      <div style={{background:"#0D47A1",color:"#fff",padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:16,fontWeight:700}}>受注判断チェッカー</div>
          <div style={{fontSize:11,opacity:.75,marginTop:1}}>いくらなら受けていい？が即わかる</div>
        </div>
        <button onClick={()=>{setSc({...cfg});setShowS(true);}}
          style={{background:"rgba(255,255,255,.2)",border:"none",color:"#fff",borderRadius:8,padding:"6px 11px",fontSize:12,fontWeight:600,cursor:"pointer"}}>設定 ⚙</button>
      </div>

      {/* クイック単価バー */}
      <div style={{background:"#1A237E",padding:"8px 14px",display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
        <span style={{fontSize:10,color:"rgba(255,255,255,.6)",marginRight:2}}>現在の設定：</span>
        {[
          {l:"軽油",v:cfg.price,u:"円/L"},
          {l:"燃費",v:cfg.mpg,u:"km/L"},
          {l:"車中泊",v:cfg.stay,u:"円/泊"},
          {l:"人件費",v:cfg.labor,u:"円/日"},
        ].map((it,i)=>(
          <button key={i} onClick={()=>{setSc({...cfg});setShowS(true);}}
            style={{background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.25)",borderRadius:6,padding:"3px 8px",cursor:"pointer",display:"flex",gap:3,alignItems:"baseline"}}>
            <span style={{fontSize:10,color:"rgba(255,255,255,.7)"}}>{it.l}</span>
            <span style={{fontSize:13,fontWeight:700,color:"#fff"}}>{it.v}</span>
            <span style={{fontSize:10,color:"rgba(255,255,255,.7)"}}>{it.u}</span>
          </button>
        ))}
        <span style={{fontSize:10,color:"rgba(255,255,255,.5)",marginLeft:"auto"}}>タップで変更 →</span>
      </div>

      {/* 入力 */}
      <div style={card}>
        <div style={{fontSize:13,fontWeight:700,color:"#0D47A1",marginBottom:10}}>案件情報を入力</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          <div><label style={lbl}>走行距離</label>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <input type="number" value={km} onChange={e=>setKm(e.target.value)} placeholder="0" inputMode="numeric" style={inp}/>
              <span style={{fontSize:12,color:"#9E9E9E",whiteSpace:"nowrap"}}>km</span>
            </div></div>
          <div><label style={lbl}>高速料金</label>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <input type="number" value={toll} onChange={e=>setToll(e.target.value)} placeholder="0" inputMode="numeric" style={inp}/>
              <span style={{fontSize:12,color:"#9E9E9E"}}>円</span>
            </div></div>
        </div>
        <div style={{marginBottom:10}}>
          <label style={lbl}>宿泊</label>
          <div style={{display:"flex",border:"1.5px solid #CFD8DC",borderRadius:8,overflow:"hidden"}}>
            {["なし","1泊","2泊","3泊以上"].map((l,i)=>(
              <button key={i} onClick={()=>setSN(i)}
                style={{flex:1,border:"none",padding:"9px 0",fontSize:12,fontWeight:600,cursor:"pointer",
                  background:sN===i?"#1565C0":"#fff",color:sN===i?"#fff":"#9E9E9E"}}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={lbl}>その他実費</label>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <input type="number" value={oth} onChange={e=>setOth(e.target.value)} placeholder="0" inputMode="numeric" style={inp}/>
              <span style={{fontSize:12,color:"#9E9E9E"}}>円</span>
            </div></div>
          <div><label style={lbl}>提示された運賃 <span style={{fontSize:11,fontWeight:400,color:"#9E9E9E"}}>任意</span></label>
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <input type="number" value={fare} onChange={e=>setFare(e.target.value)} placeholder="0" inputMode="numeric" style={inp}/>
              <span style={{fontSize:12,color:"#9E9E9E"}}>円</span>
            </div></div>
        </div>
      </div>

      {/* 価格ガイド */}
      {hasInput&&(
        <div style={{margin:"10px 10px 0",borderRadius:12,overflow:"hidden",boxShadow:"0 2px 12px rgba(0,0,0,.12)"}}>
          <div style={{background:"#0D47A1",color:"#fff",padding:"10px 14px 8px"}}>
            <div style={{fontSize:13,fontWeight:700}}>受注価格ガイド（目標{cfg.target}%利益）</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",background:"#fff"}}>
            {[
              {lc:"#E65100",val:BE,lbl:"受注デッドライン",sub:"これ以下は赤字"},
              {lc:"#1B5E20",val:TG,lbl:`目標ライン（${cfg.target}%）`,sub:"この金額で交渉を"},
              {lc:"#1565C0",val:TGnoToll,lbl:"高速を荷主負担にした場合",sub:`高速${fmt(TL)}円は別途`},
              {lc:"#1565C0",val:perKm,lbl:"1km単価（目標達成）",sub:KM>0?`走行${fmt(KM)}km`:"距離を入力"},
            ].map((b,i)=>(
              <div key={i} style={{padding:"12px 10px",borderBottom:"1px solid #F0F4F8",borderRight:i%2===0?"1px solid #F0F4F8":"none"}}>
                <div style={{fontSize:10,fontWeight:700,color:b.lc,marginBottom:3}}>{b.lbl}</div>
                <div style={{fontSize:18,fontWeight:800,color:b.lc,lineHeight:1.1}}>{b.val!=null?fmt(b.val)+"円":"—"}</div>
                <div style={{fontSize:10,color:"#9E9E9E",marginTop:2}}>{b.sub}</div>
              </div>
            ))}
          </div>

          {/* バー */}
          {FR>0&&TG&&(
            <div style={{background:"#fff",padding:"12px 14px",borderTop:"1px solid #F0F4F8"}}>
              <div style={{fontSize:11,fontWeight:600,color:"#424242",marginBottom:6}}>提示運賃の位置づけ</div>
              <div style={{position:"relative",height:24,borderRadius:8,overflow:"visible",background:"#F5F5F5",marginBottom:20}}>
                <div style={{position:"absolute",top:0,bottom:0,left:0,width:beP+"%",background:"#FFCDD2",borderRadius:"8px 0 0 8px"}}/>
                <div style={{position:"absolute",top:0,bottom:0,left:beP+"%",width:(tgP-beP)+"%",background:"#FFE0B2"}}/>
                <div style={{position:"absolute",top:0,bottom:0,left:tgP+"%",right:0,background:"#C8E6C9",borderRadius:"0 8px 8px 0"}}/>
                {frP!=null&&(
                  <div style={{position:"absolute",top:-5,bottom:-5,left:frP+"%",width:3,background:"#1565C0",borderRadius:2,transform:"translateX(-50%)",zIndex:2}}>
                    <div style={{position:"absolute",top:-13,left:"50%",transform:"translateX(-50%)",fontSize:9,color:"#1565C0",whiteSpace:"nowrap",fontWeight:700}}>▼</div>
                    <div style={{position:"absolute",bottom:-16,left:"50%",transform:"translateX(-50%)",fontSize:9,color:"#1565C0",whiteSpace:"nowrap",fontWeight:700}}>{fmt(FR)}円</div>
                  </div>
                )}
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:"#9E9E9E"}}>
                <span>赤字</span><span>{fmt(BE)}円</span><span>{fmt(TG)}円</span><span>余裕あり</span>
              </div>

              {/* 判定 */}
              {judgement&&(
                <div style={{marginTop:10,background:jc.bg,border:`1.5px solid ${jc.bd}`,borderRadius:10,padding:"10px 14px",textAlign:"center"}}>
                  <div style={{fontSize:18,fontWeight:800,color:jc.tx}}>{judgement.icon} {judgement.text}</div>
                  {profit!==null&&<div style={{fontSize:12,color:jc.tx,marginTop:3}}>利益 {profit>=0?"+":""}{fmt(profit)}円　{fmtP(margin)}</div>}
                  {FR>0&&FR<TG&&<div style={{fontSize:12,color:jc.tx,marginTop:2}}>目標まであと <strong>{fmt(TG-FR)}円</strong> 不足</div>}
                </div>
              )}

              {/* 交渉ヒント */}
              {FR>0&&FR<TG&&(
                <div style={{background:"#FFF3E0",borderLeft:"4px solid #F57C00",borderRadius:"0 8px 8px 0",padding:"8px 10px",marginTop:8,fontSize:11,color:"#E65100",lineHeight:1.7}}>
                  <strong style={{display:"block",marginBottom:2}}>交渉ヒント</strong>
                  ・高速{fmt(TL)}円を荷主負担に → 目標{fmt(TGnoToll)}円に下がります<br/>
                  ・燃料サーチャージを請求する<br/>
                  ・帰り荷を確保してコストを下げる
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 内訳 */}
      {hasInput&&c&&(
        <div style={{margin:"10px 10px 0"}}>
          <div onClick={()=>setShowBd(!showBd)}
            style={{background:"#fff",borderRadius:showBd?"12px 12px 0 0":12,padding:"10px 14px",cursor:"pointer",boxShadow:"0 1px 4px rgba(0,0,0,.08)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,fontWeight:700,color:"#0D47A1"}}>経費の内訳</span>
            <span style={{fontSize:11,color:"#9E9E9E",transform:showBd?"rotate(180deg)":"none",transition:"transform .2s"}}>▼</span>
          </div>
          {showBd&&(
            <div style={{background:"#fff",borderRadius:"0 0 12px 12px",padding:"10px 14px",boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
              {[
                {l:`燃料（${fmt(KM)}km÷${cfg.mpg}×${cfg.price}円）`,v:c.fuel},
                {l:"高速料金",v:c.toll},
                sN>0?{l:`宿泊費（${sN}泊）`,v:c.stayAmt}:null,
                OT>0?{l:"その他実費",v:c.oth}:null,
                {l:"車両経費引当（日割）",v:c.fix},
                {l:"人件費（日割）",v:c.lab},
              ].filter(Boolean).map((r,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 8px",borderRadius:6,marginBottom:4,background:"#FFEBEE",color:"#C62828",fontSize:12}}>
                  <span>{r.l}</span><span style={{fontWeight:700}}>−{fmt(r.v)}円</span>
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",padding:"6px 8px",borderRadius:6,background:"#E8EAF6",color:"#283593",fontSize:13,fontWeight:700,marginTop:2}}>
                <span>合計経費</span><span>{fmt(c.total)}円</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 設定パネル */}
      {showS&&(
        <div style={{position:"fixed",inset:0,zIndex:200}}>
          <div onClick={()=>setShowS(false)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.5)"}}/>
          <div style={{position:"absolute",bottom:0,left:0,right:0,background:"#fff",borderRadius:"16px 16px 0 0",maxHeight:"85vh",overflowY:"auto",padding:16}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <span style={{fontSize:16,fontWeight:700}}>基本設定</span>
              <button onClick={()=>setShowS(false)} style={{border:"none",background:"#F5F5F5",borderRadius:"50%",width:32,height:32,fontSize:18,cursor:"pointer"}}>×</button>
            </div>
            {[
              {title:"燃料",fields:[{k:"mpg",l:"燃費",u:"km/L",step:"0.1"},{k:"price",l:"軽油単価",u:"円/L"}]},
              {title:"車両・固定費",fields:[{k:"days",l:"月次稼働日数",u:"日"},{k:"veh",l:"月次車両経費",u:"円/月"},{k:"stay",l:"宿泊費（1泊）",u:"円"}]},
              {title:"人件費",fields:[{k:"labor",l:"日当換算",u:"円/日"}]},
              {title:"採算ライン",fields:[{k:"target",l:"目標利益率（◎）",u:"%"},{k:"warn",l:"最低利益率（警告）",u:"%"}]},
            ].map((sec,si)=>(
              <div key={si} style={{marginBottom:16}}>
                <div style={{fontSize:11,fontWeight:700,color:"#0D47A1",background:"#E3F2FD",padding:"5px 8px",borderRadius:6,marginBottom:8}}>{sec.title}</div>
                <div style={{display:"grid",gridTemplateColumns:sec.fields.length===1?"1fr":"1fr 1fr",gap:8}}>
                  {sec.fields.map(f=>(
                    <div key={f.k}>
                      <label style={lbl}>{f.l}</label>
                      <div style={{display:"flex",alignItems:"center",gap:5}}>
                        <input type="number" value={sc[f.k]} step={f.step||"1"} inputMode="decimal"
                          onChange={e=>setSc(p=>({...p,[f.k]:parseFloat(e.target.value)||0}))} style={inp}/>
                        <span style={{fontSize:11,color:"#9E9E9E",whiteSpace:"nowrap"}}>{f.u}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button onClick={()=>{setCfg({...sc});try{localStorage.setItem("chk_cfg",JSON.stringify(sc));}catch(e){}setShowS(false);}}
              style={{display:"block",width:"100%",background:"#1565C0",color:"#fff",border:"none",borderRadius:10,padding:13,fontSize:15,fontWeight:700,cursor:"pointer"}}>
              保存する
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
