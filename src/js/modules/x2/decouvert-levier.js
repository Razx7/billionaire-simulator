/* ---------- Découvert & levier ---------- */
const MARGIN_MAX=8, MARGIN_INT_DAY=.0006, MARGIN_BORROW_DAY=.0004, MARGIN_CALL=.2, MARGIN_WARN=.5, MARGIN_LIQ_FEE=.02;
function marginDaily(){
 const e=s.v4.x2.margin;
 for(let k=e.positions.length-1;k>=0;k--){
  const p=e.positions[k];
  const price=s.market[p.i].price;
  const drift=macro()[2];
  p.fees=round(p.fees+(p.side==='long'?p.debt*(MARGIN_INT_DAY+Math.max(0,drift)*.8):p.qty*price*(MARGIN_BORROW_DAY+Math.max(0,-drift)*.5)));
  const m=marginMetrics(p);
  if(m.ratio<MARGIN_CALL){
   const payout=Math.max(0,round(m.equity-m.value*MARGIN_LIQ_FEE)), pnl=round(payout-p.collateral);
   transferIn(payout);e.realized=round(e.realized+pnl);e.calls++;e.positions.splice(k,1);
   journal('Liquidation de position',payout,assetName(p.i));
   rivalLog('Appel de marge',assetName(p.i)+' liquidée : '+(pnl>=0?'+':'')+compact(pnl)+'.','bad');
  }else if(m.ratio<MARGIN_WARN&&!p.warned){
   p.warned=true;rivalLog('Marge faible',assetName(p.i)+' : '+Math.round(m.ratio*100)+' % de la garantie restante, liquidation sous 20 %.','bad');
  }else if(m.ratio>=MARGIN_WARN+.05)p.warned=false;
 }
}

