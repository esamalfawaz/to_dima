/* All letters now live in Supabase. No fallback messages are generated. */
(() => {
 const isFuture=t=>String(t||"").includes("المستقبل");
 const valid=(r,t)=>Boolean(r?.personal_message?.trim() && (isFuture(t)||r?.verse?.trim()));
 const complete=(records,t)=>(records||[]).filter(r=>valid(r,t)).sort((a,b)=>a.position-b.position);
 window.DimaLetters=Object.freeze({isFuture,valid,complete});
})();
