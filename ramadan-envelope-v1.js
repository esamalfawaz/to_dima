/* A private-on-device Ramadan letter collection. No database or old-envelope state. */
(function(global){
  "use strict";
  const LETTERS=Object.freeze([
    "يا حبي العظيم .. اول رمضان النا سوا .. ولما اتطلع على حكايتنا بحس انه ربنا رزقني باجمل انسانة ممكن يلاقيها قلبي .. انتي بعيني ملكة بكل تفاصيلك .. وطيبتك هي اكثر اشي بخليني احمد الله عليكي.",
    "حبيبتي .. في شي فيكي ما بقدر اوصفه بكلمة .. حنيتك بتوصلني حتى لو بينا مسافات .. وبحس قلبك مثل قلب ملاك من كثر ما فيه رحمة .. يا رب تكون كل الدنيا حنونة عليكي.",
    "يا عمري .. احلى شي بهالهلال انه ذكرني باول شهر النا سوا .. نفسي بعد سنين كل ما نشوفه نتذكر قديش كان قلبنا مليان شوق وحب .. ونحمد الله انه جمعنا بالحلال.",
    "قلبي انتي .. بحب اتخيل صوتك اخر اليوم وانتي بتحكيلي ابسط التفاصيل .. ما بتعرفي قديش كل كلمة منك الها قيمة عندي .. احلى لحظاتي هي اللي بتكوني معي فيها.",
    "يا روحي .. انتي مش بحاجة تعملي اي اشي عشان تكبري بعيني .. انا بحبك مثل ما انتي .. في ضحكتك وفي هدوئك وفي كل حالاتك .. قلبك عندي غالي اكثر من كل كلام الدنيا.",
    "يا عيوني .. لو كان في وردة بتشبه رقة قلبك كان جبتلك بستان منها .. بس ولا وردة بالدنيا بتوصل للي بشوفه بعيونك .. الله يديم هالجمال بقلبي طول العمر.",
    "يا حبيبتي .. احلى نعمة بالنسبة الي انه في انسانة زيك بحياتي .. بتحس بالدنيا بقلب حنون .. وبتخلي الحكي البسيط اله طعم ثاني .. بحب هالتفاصيل فيكي اكثر مما بتتخيلي.",
    "يا حبي العظيم .. امنيتي تضل دايما الدنيا حلوة عليكي .. واذا مر يوم مش حلو بدي اكون جنبك بحنية وحب .. انتي بتستاهلي قلب يسمعك ويقدرك بكل حالاتك.",
    "يا ملكة قلبي .. نفسي اول سحور النا ببيتنا يكون مليان ضحك .. اجهزلك اللي بتحبيه واقعد قبالك وانا مش مصدق انك صرتي حلالي .. يا رب تعجللنا هاليوم.",
    "يا كل عمري .. انتي بالنسبة الي اكثر من حبيبة .. انتي انسانة بحترم قلبها وعقلها وبفتخر بحنيتها .. نفسي اضل اتعلم تفاصيلك الحلوة حتى بعد مية سنة.",
    "حبي العظيم .. لو اقدر اجمعلك كل الدعوات الحلوة بهالشهر كان حطيتهم بقلب وردة وقدمتها الك .. يا رب سعادة تليق بقلبها ونور يرافقها وين ما راحت.",
    "يا حبيبتي .. لما اشوفك مبسوطة بحس كل الدنيا بتضحك معي .. وانا بحبك حتى بلحظات الهدوء .. فرحتك غالية علي ووجودك عندي اغلى من اي شي.",
    "يا عمري .. بتخيل سفرة رمضان النا .. بسيطة ودافية وفيها اكل بتحبيه .. وانا جالس معك وبضحك من قلبي .. بحس هاي الحياة الحلوة اللي بستناها.",
    "يا عيوني .. كل ما افكر بالمستقبل بشوف الحنية اللي بقلبك وهي معبية بيتنا .. بحمد الله اني بحب انسانة طيبة زيك .. ويا رب اكون دايما جدير بهالحب.",
    "حبيبتي .. الله يجعل قلبك دايما محاط بنفس اللطف اللي بشوفه فيكي .. ويرزقك من الحياة اجمل لحظاتها .. لانه بعيني انتي بتستاهلي كل خير بالعالم.",
    "يا حبي العظيم .. بليالي رمضان المباركة بدعي ربنا يجمعني فيكي بالحلال .. ويباركلنا بمحبتنا .. ويخلي ضحكتك اول فرحة بشوفها كل صباح.",
    "يا ملكتي .. لو كل سنة مرت عليكي غيرت تفاصيل من الدنيا رح تظلي انتي بعيوني نفس الانسانة اللي خطفت قلبي .. وكل يوم رح الاقي سبب جديد احبك عشانه.",
    "يا روحي .. بتخيلك جنبي قبل اذان المغرب .. كاسة من مشروبك الحلو وفانوس صغير وبيت هادي .. وانا بتطلع بعيونك .. هيك لحظة عندي بتسوى كنوز الدنيا.",
    "يا حبي العظيم .. بتخيل فرحة العيد وانتي اول وجه اشوفه .. احكي لك كل عام وانتي حلالي وملكة قلبي .. يا رب يجعل هالحلم حقيقة ويديم علينا الفرح.",
    "حبيبتي انتي .. لو بدي اختم كل هالرسائل بكلمة فهي الحمد لله عليك .. الحمد لله على قلبك الحنون وعلى طيبتك وعلى كل اشي فيكي .. الله يجمعنا بالحلال ويكتبلك كل الخير اللي بتستاهليه .. بحبك حب ما بعرف اوصفه يا ملاك قلبي ❤️"
  ]);
  const KEY="dima-ramadan-envelope-next-v1";
  let serial=0;
  const activeMounts=new WeakMap();
  function validIndex(value){
    if(typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<LETTERS.length)return value;
    if(typeof value==="string"&&/^(0|[1-9]|1[0-9])$/.test(value))return Number(value);
    return null;
  }
  function mount(host, options={}){
    if(!host||typeof host.appendChild!=="function")throw new TypeError("RamadanEnvelope.mount requires a host element");
    activeMounts.get(host)?.();
    const doc=host.ownerDocument||global.document;
    const preview=!!options.preview;
    let index=validIndex(options.start)??0;
    let opened=false,busy=false,disposed=false,timer=0;
    const id="ramadan-letter-"+(++serial);
    const section=doc.createElement("section");
    section.className="rde";
    section.dir="rtl";
    section.setAttribute("aria-label","رسالة رمضانية الك");
    section.innerHTML=`
      <div class="rde-heading">
        <span class="rde-kicker"><i></i> هدية من القلب <i></i></span>
        <h2>رسالة رمضانية الك</h2>
        <p>مع كل فتحة للظرف .. كلمة جديدة من قلبي الك</p>
      </div>
      <div class="rde-stage">
        <span class="rde-lattice" aria-hidden="true"></span>
        <svg class="rde-moon" viewBox="0 0 120 102" aria-hidden="true" focusable="false">
          <defs><linearGradient id="${id}-gold" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff1b8"/><stop offset=".45" stop-color="#d69f52"/><stop offset="1" stop-color="#a56d36"/></linearGradient></defs>
          <path d="M62 9a39 39 0 1 0 44 56C81 80 50 65 44 41 41 27 48 18 62 9Z" fill="url(#${id}-gold)" stroke="#fae2a6" stroke-width="1.2"/>
          <path d="M93 9l3.2 7.4L104 19l-7.8 2.8L93 29l-3.2-7.2L82 19l7.8-2.6ZM70 40l2.1 4.7L77 47l-4.9 2.2L70 54l-2.1-4.8L63 47l4.9-2.3Z" fill="#f0c782"/>
        </svg>
        <svg class="rde-lantern rde-lantern-left" viewBox="0 0 55 120" aria-hidden="true" focusable="false">
          <path d="M27.5 0v31m-5-1c0-7 10-7 10 0m-17 17 12-15 12 15M15 47H40L45 54H10ZM13 55l4 49h21l4-49M17 104l10.5 10L38 104M27.5 56v46M12 61h31M16 96h24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="m22 65-3 27h17l-3-27Z" fill="#f5c977" opacity=".54"/>
        </svg>
        <svg class="rde-lantern rde-lantern-right" viewBox="0 0 55 120" aria-hidden="true" focusable="false">
          <path d="M27.5 0v31m-5-1c0-7 10-7 10 0m-17 17 12-15 12 15M15 47H40L45 54H10ZM13 55l4 49h21l4-49M17 104l10.5 10L38 104M27.5 56v46M12 61h31M16 96h24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="m22 65-3 27h17l-3-27Z" fill="#f5c977" opacity=".54"/>
        </svg>
        <div class="rde-object">
          <div class="rde-paper-motion" aria-hidden="true">
            <div class="rde-paper-mask">
              <article class="rde-letter" id="${id}" aria-label="رسالة من القلب" aria-hidden="true">
                <span class="rde-paper-ornament" aria-hidden="true">✧</span>
                <span class="rde-paper-title">يا حبي العظيم</span>
                <span class="rde-paper-rule" aria-hidden="true"></span>
                <p class="rde-letter-text"></p>
                <span class="rde-paper-signature">من قلبي الك ♡</span>
                <span class="rde-paper-ornament rde-paper-ornament-bottom" aria-hidden="true">✧</span>
              </article>
            </div>
          </div>
          <div class="rde-envelope" aria-hidden="true">
            <span class="rde-back"></span>
            <span class="rde-fold rde-fold-left"></span>
            <span class="rde-fold rde-fold-right"></span>
            <span class="rde-fold rde-fold-bottom"></span>
            <span class="rde-bottom-emboss">✧</span>
            <span class="rde-flap"><span class="rde-face rde-face-outside"></span><span class="rde-face rde-face-inside"></span>
              <span class="rde-seal"><svg viewBox="0 0 44 44" aria-hidden="true" focusable="false"><path d="M23 6a16 16 0 1 0 15 22C29 35 13 27 13 17 13 12 17 8 23 6Z" fill="currentColor"/><path d="M31 6l1.6 4.4 4.5 1.6-4.5 1.6L31 18l-1.6-4.4-4.5-1.6 4.5-1.6Z" fill="currentColor"/></svg></span>
            </span>
          </div>
        </div>
        <span class="rde-hint" aria-hidden="true">افتحي رسالتي <span>♡</span></span>
        <button class="rde-trigger" type="button" aria-expanded="false" aria-controls="${id}" aria-label="افتحي رسالتي الرمضانية"></button>
      </div>
      <p class="rde-live" aria-live="polite" aria-atomic="true"></p>
      <span class="rde-footer" aria-hidden="true">✧ رمضان يجمع قلوبنا بالخير ✧</span>`;
    host.appendChild(section);
    const stage=section.querySelector(".rde-stage");
    const trigger=section.querySelector(".rde-trigger");
    const article=section.querySelector(".rde-letter");
    const paperMotion=section.querySelector(".rde-paper-motion");
    const body=section.querySelector(".rde-letter-text");
    const hint=section.querySelector(".rde-hint");
    const live=section.querySelector(".rde-live");
    function take(){
      if(!preview){
        try{const saved=validIndex(global.localStorage.getItem(KEY));if(saved!==null)index=saved;}catch(_){}
      }
      const message=LETTERS[index];
      index=(index+1)%LETTERS.length;
      if(!preview){try{global.localStorage.setItem(KEY,String(index));}catch(_){}}
      return message;
    }
    function finish(){
      timer=0;
      if(disposed)return;
      if(opened)live.textContent=body.textContent;
      else{body.textContent="";live.textContent="";}
      busy=false;
      stage.setAttribute("aria-busy","false");
    }
    function toggle(){
      if(disposed||busy)return;
      opened=!opened;
      busy=true;
      stage.setAttribute("aria-busy","true");
      trigger.setAttribute("aria-expanded",String(opened));
      trigger.setAttribute("aria-label",opened?"سكري الرسالة الرمضانية":"افتحي رسالتي الرمضانية");
      hint.textContent=opened?"سكري رسالتي ♡":"افتحي رسالتي ♡";
      if(opened){
        body.textContent=take();
        article.setAttribute("aria-hidden","false");
        paperMotion.setAttribute("aria-hidden","false");
        void stage.offsetWidth;
        section.classList.add("rde-open");
      }else{
        article.setAttribute("aria-hidden","true");
        paperMotion.setAttribute("aria-hidden","true");
        section.classList.remove("rde-open");
      }
      if(typeof global.matchMedia==="function"&&global.matchMedia("(prefers-reduced-motion: reduce)").matches)finish();
      else timer=global.setTimeout(finish,opened?830:900);
    }
    trigger.addEventListener("click",toggle);
    function cleanup(){
      if(disposed)return;
      disposed=true;
      if(timer)global.clearTimeout(timer);
      trigger.removeEventListener("click",toggle);
      section.remove();
      if(activeMounts.get(host)===cleanup)activeMounts.delete(host);
    }
    activeMounts.set(host,cleanup);
    return cleanup;
  }
  global.RamadanEnvelope=Object.freeze({mount});
})(window);
