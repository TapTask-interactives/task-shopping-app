
const DATA = {
  morning: {
    title: "الروتين الصباحي قبل المدرسة",
    icon: "🌅",
    accent: "#0DB1B5",
    tasks: [
      "غسل الوجه","ترتيب السرير","صلاة الصبح","دخول الحمام","تنظيف الأسنان",
      "ارتداء ملابس المدرسة","تمشيط الشعر","وضع العطر","تناول الإفطار",
      "ارتداء الحذاء","أخذ حقيبة المدرسة","أخذ اللانشبوكس","أخذ زجاجة المياة",
      "أخذ الواجبات المطلوبة","أخذ الأدوات المهمة","أذكار الصباح"
    ]
  },
  night: {
    title: "الروتين الليلي",
    icon: "🌙",
    accent: "#6E3FA3",
    tasks: [
      "ترتيب غرفتي","التأكد من الأدوات","تجهيز ملابس المدرسة","تجهيز حقيبة المدرسة",
      "التأكد من الواجبات","تجهيز زجاجة المياه","دخول الحمام","تجهيز اللانشبوكس",
      "أذكار النوم","تمشيط الشعر","تنظيف الأسنان","صلاة العشاء"
    ]
  },
  study: {
    title: "روتين المذاكرة",
    icon: "📚",
    accent: "#FFB11A",
    tasks: [
      "تجهيز مكان المذاكرة","إبعاد الألعاب والمشتتات","تجهيز الكتب والأدوات",
      "مراجعة المطلوب اليوم","حل واجب المدرسة","حل واجب الدرس","عمل الأنشطة",
      "مراجعة دفاتر الفصل","استكمال دفاتر المدرسة","استكمال كتب المدرسة"
    ]
  },
  quran: {
    title: "روتين حفظ ومراجعة القرآن",
    icon: "📖",
    accent: "#0DB1B5",
    tasks: [
      "قراءة تفسير 5 آيات","حفظ الـ5 آيات","مراجعة سورة سابقة","مراجعة الـ5 آيات الجدد"
    ]
  },
  room: {
    title: "روتين ترتيب الغرفة",
    icon: "🧸",
    accent: "#6E3FA3",
    tasks: [
      "تجميع الألعاب في مكانها","تجميع القمامة","ترتيب الملابس","ترتيب الكتب",
      "ترتيب السرير","كنس الأرض","تلميع الأسطح"
    ]
  }
};

const state = {
  childName: "",
  childAge: "",
  routines: {},
  current: null,
  customDraft: "",
  childPhoto: null
};

const app = document.getElementById("app");

function arNum(n){
  return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
}
function esc(value){
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  }[c]));
}
function totalSelected(){
  return Object.values(state.routines).reduce((sum,r) => sum + r.tasks.length + r.custom.length, 0);
}
function selectedRoutineCount(){
  return Object.keys(state.routines).filter(k => state.routines[k].tasks.length || state.routines[k].custom.length).length;
}
function toast(msg){
  const t=document.querySelector(".toast") || (() => {
    const x=document.createElement("div"); x.className="toast"; document.body.appendChild(x); return x;
  })();
  t.textContent=msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),1800);
}

function footerSafeTop(){
  window.scrollTo({top:0,behavior:"smooth"});
}


function fileToDataUrl(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
    reader.readAsDataURL(file);
  });
}

function dataUrlToBlob(dataUrl){
  const [header, body] = dataUrl.split(",");
  const mime = (header.match(/data:(.*?);base64/) || [,"image/png"])[1];
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
  return new Blob([bytes], {type:mime});
}

function getSummaryLines(){
  const lines = [];
  lines.push("طلب TapTask");
  lines.push("");
  lines.push(`اسم الطفل: ${state.childName}`);
  lines.push(`العمر: ${state.childAge} سنوات`);
  lines.push("");
  Object.entries(state.routines)
    .filter(([_, selected])=>selected.tasks.length || selected.custom.length)
    .forEach(([key, selected])=>{
      const routine=DATA[key];
      lines.push(`${routine.title}`);
      selected.tasks.forEach((task,i)=>lines.push(`${i+1}. ${task}`));
      selected.custom.forEach(task=>lines.push(`+ ${task} (مهمة مضافة)`));
      lines.push("");
    });
  return lines;
}

async function createSummaryImage(){
  const canvas=document.createElement("canvas");
  const width=1200;
  const lines=getSummaryLines();
  const lineHeight=44;
  const top=90;
  const bottom=105;
  canvas.width=width;
  canvas.height=top + lines.length*lineHeight + bottom;

  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#F6F9FC";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // Decorative brand bars.
  ctx.fillStyle="#07184D"; ctx.fillRect(0,0,width,16);
  ctx.fillStyle="#0DB1B5"; ctx.fillRect(0,16,width/3,8);
  ctx.fillStyle="#FFB11A"; ctx.fillRect(width/3,16,width/3,8);
  ctx.fillStyle="#6E3FA3"; ctx.fillRect((width/3)*2,16,width/3,8);

  ctx.direction="rtl";
  ctx.textAlign="right";
  let y=top;

  lines.forEach((line,index)=>{
    const isTitle=index===0;
    const isBlank=!line;
    if(isBlank){y+=18;return;}
    ctx.font=isTitle ? "800 38px Cairo, Arial" : "600 25px Cairo, Arial";
    ctx.fillStyle=isTitle ? "#07184D" : "#18233A";
    ctx.fillText(line,width-70,y);
    y+=lineHeight;
  });

  ctx.direction="ltr";
  ctx.textAlign="center";
  ctx.font="700 18px Cairo, Arial";
  ctx.fillStyle="#07184D";
  ctx.fillText("TapTask • Interactive Tasks. Daily Success.",width/2,canvas.height-42);

  return new Promise(resolve=>canvas.toBlob(resolve,"image/png",1));
}

async function shareOrder(){
  const summaryBlob=await createSummaryImage();
  const files=[new File([summaryBlob],"TapTask-order.png",{type:"image/png"})];

  if(state.childPhoto?.file){
    files.push(state.childPhoto.file);
  }

  const shareData={
    title:"طلب TapTask",
    text:`طلب ميني آب لطفل: ${state.childName} — ${state.childAge} سنوات`,
    files
  };

  if(navigator.canShare && navigator.canShare({files})){
    try{
      await navigator.share(shareData);
      return true;
    }catch(err){
      if(err?.name==="AbortError") return false;
    }
  }

  // Fallback: download the summary image and open WhatsApp with the text.
  const objectUrl=URL.createObjectURL(summaryBlob);
  const a=document.createElement("a");
  a.href=objectUrl;
  a.download="TapTask-order.png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);

  const activeRoutines = Object.entries(state.routines)
    .filter(([_, selected]) => selected.tasks.length || selected.custom.length);
  let message = `مرحبًا TapTask 🌟\n\nأرغب في طلب ميني آب لطفلي.\n\n`;
  message += `👤 اسم الطفل: ${state.childName}\n`;
  message += `🎂 العمر: ${state.childAge} سنوات\n\n`;
  activeRoutines.forEach(([key, selected])=>{
    const routine=DATA[key];
    message += `${routine.icon} ${routine.title}\n`;
    selected.tasks.forEach((task,i)=>message += `${i+1}. ${task}\n`);
    selected.custom.forEach(task=>message += `+ ${task} (مهمة مضافة)\n`);
    message += `\n`;
  });
  message += `📸 سأرسل صورة الطفل الأصلية أيضًا إذا كانت مرفقة.`;

  window.open(`https://wa.me/201013276154?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");
  toast("تم تجهيز صورة الطلب وفتح واتساب. أرفقي الصورة الأصلية إذا طلبها واتساب.");
  return false;
}

function renderHome(){
  app.innerHTML = `
    <section class="hero">
      <span class="hero-badge"><span class="dot"></span> TapTask</span>
      <h1><span class="teal">صممي</span> روتين طفلك <span class="orange">بنفسك</span></h1>
      <p>اختاري المهام التي تناسب طفلك، راجعي اختياراتك في النهاية، ثم أرسلي لنا لقطة الشاشة لنبدأ بتصميم الميني آب الخاص بكم.</p>
    </section>

    <section class="card form-card">
      <div class="section-title">
        <h2>بيانات الطفل</h2>
        <span class="step-note">الخطوة ١ من ٣</span>
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="childName">اسم الطفل</label>
          <input id="childName" type="text" placeholder="مثال: يونس" autocomplete="name" />
        </div>
        <div class="field">
          <label for="childAge">عمر الطفل</label>
          <input id="childAge" type="number" min="1" max="18" placeholder="مثال: ٨" inputmode="numeric" />
        </div>
      </div>
      <div id="formError" class="error">من فضلك اكتبي اسم الطفل وعمره للمتابعة.</div>
      <div class="photo-upload">
        <div class="photo-upload-title">📸 صورة الطفل <span>(اختيارية)</span></div>
        <p class="photo-help">
          ارفعي صورة واضحة للوجه فقط، من الأمام قدر الإمكان، مع خلفية منفصلة وواضحة عن الوجه والشعر.
          تجنبي الخلفية السوداء إذا كان شعر الطفل أسود، والصور المظلمة أو التي يظهر فيها الجسم كاملًا.
          سنستخدم الصورة لتحويلها إلى صورة كرتونية داخل الميني آب.
        </p>
        <label class="upload-btn">
          <input id="childPhoto" type="file" accept="image/*" />
          <span>اختيار صورة من الجهاز</span>
        </label>
        <div id="photoPreview" class="photo-preview" hidden>
          <img alt="معاينة صورة الطفل" />
          <div>
            <strong>تم اختيار الصورة ✓</strong>
            <button type="button" id="removePhoto" class="remove-photo">حذف الصورة</button>
          </div>
        </div>
      </div>

      <div class="actions">
        <button class="primary-btn full" id="startBtn">ابدئي اختيار المهام ✨</button>
      </div>
    </section>
  `;
  document.getElementById("childName").value = state.childName;
  document.getElementById("childAge").value = state.childAge;

  const photoInput = document.getElementById("childPhoto");
  const photoPreview = document.getElementById("photoPreview");
  const photoPreviewImg = photoPreview.querySelector("img");

  if(state.childPhoto){
    photoPreview.hidden = false;
    photoPreviewImg.src = URL.createObjectURL(state.childPhoto.file);
  }

  photoInput.addEventListener("change", async ()=>{
    const file = photoInput.files?.[0];
    if(!file) return;
    if(!file.type.startsWith("image/")){
      toast("من فضلك اختاري ملف صورة.");
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    state.childPhoto = { file, dataUrl, name: file.name, type: file.type };
    photoPreview.hidden = false;
    photoPreviewImg.src = URL.createObjectURL(file);
  });

  document.getElementById("removePhoto").addEventListener("click",()=>{
    if(photoPreviewImg.src.startsWith("blob:")) URL.revokeObjectURL(photoPreviewImg.src);
    state.childPhoto = null;
    photoInput.value = "";
    photoPreview.hidden = true;
    photoPreviewImg.removeAttribute("src");
  });

  document.getElementById("startBtn").addEventListener("click",()=>{
    const name=document.getElementById("childName").value.trim();
    const age=document.getElementById("childAge").value.trim();
    if(!name || !age){
      document.getElementById("formError").classList.add("show");
      return;
    }
    state.childName=name; state.childAge=age;
    renderRoutines();
    footerSafeTop();
  });
}

function renderRoutines(){
  const entries=Object.entries(DATA);
  app.innerHTML = `
    <div class="topbar">
      <button class="back" id="homeBack">→ تعديل بيانات الطفل</button>
      <div class="selected-child">${esc(state.childName)} · ${arNum(state.childAge)} سنوات</div>
    </div>
    <div class="progress"><div style="width:66%"></div></div>

    <div class="section-title">
      <h2>اختاري الروتين الذي تريدينه</h2>
      <span class="step-note">الخطوة ٢ من ٣</span>
    </div>

    <div class="routines-grid">
      ${entries.map(([key,r])=>{
        const saved=state.routines[key];
        const count=saved ? saved.tasks.length + saved.custom.length : 0;
        return `
          <button class="routine-card" data-routine="${key}" style="--accent:${r.accent}">
            <div class="routine-icon">${r.icon}</div>
            <h3>${r.title}</h3>
            <p>${r.tasks.length} مهام مقترحة${count ? ` · ${arNum(count)} مهام مختارة` : ""}</p>
            <div class="routine-count">${count ? "تعديل الاختيارات ←" : "اختيار المهام ←"}</div>
          </button>
        `;
      }).join("")}
    </div>

    <div class="actions">
      <button class="secondary-btn" id="checkoutBtn">مراجعة اختياراتي (${arNum(totalSelected())})</button>
    </div>
    <div id="routineToast" class="toast"></div>
  `;

  document.getElementById("homeBack").addEventListener("click",()=>{renderHome();footerSafeTop()});
  document.querySelectorAll(".routine-card").forEach(btn=>{
    btn.addEventListener("click",()=>{
      state.current=btn.dataset.routine;
      if(!state.routines[state.current]) state.routines[state.current]={tasks:[],custom:[]};
      renderTasks(state.current);
      footerSafeTop();
    });
  });
  document.getElementById("checkoutBtn").addEventListener("click",()=>{
    if(totalSelected()===0){toast("اختاري مهمة واحدة على الأقل أولًا.");return;}
    renderCheckout();footerSafeTop();
  });
}

function renderTasks(key){
  const r=DATA[key];
  const saved=state.routines[key] || {tasks:[],custom:[]};
  state.routines[key]=saved;

  app.innerHTML = `
    <div class="topbar">
      <button class="back" id="backRoutines">→ العودة للروتينات</button>
      <div class="selected-child">${esc(state.childName)} · ${arNum(state.childAge)} سنوات</div>
    </div>
    <div class="progress"><div style="width:82%"></div></div>

    <div class="section-title">
      <div>
        <h2>${r.icon} ${r.title}</h2>
        <span class="step-note">${arNum(r.tasks.length)} مهام مقترحة</span>
      </div>
      <span class="step-note">المختار: ${arNum(saved.tasks.length + saved.custom.length)}</span>
    </div>

    <div id="taskList">
      ${r.tasks.map((task,i)=>{
        const checked=saved.tasks.includes(task);
        return `
          <div class="task-card ${checked ? "selected":""}">
            <label>
              <input type="checkbox" data-task="${esc(task)}" ${checked ? "checked":""}>
              <span class="custom-check">${checked ? "✓":""}</span>
              <span class="task-text">${arNum(i+1)}. ${task}</span>
            </label>
          </div>
        `;
      }).join("")}
    </div>

    <div class="add-custom">
      <div class="add-custom-title">＋ أريد إضافة مهمة غير موجودة في القائمة المقترحة</div>
      <div class="custom-row">
        <input id="customInput" type="text" placeholder="اكتبي المهمة التي تريدين إضافتها..." />
        <button class="add-btn" id="addCustom">إضافة</button>
      </div>
      <div class="custom-list" id="customList">
        ${saved.custom.map((task,i)=>`
          <span class="custom-chip">${esc(task)}
            <button class="remove-chip" data-custom-index="${i}" aria-label="حذف">×</button>
          </span>
        `).join("")}
      </div>
    </div>

    <div class="actions">
      <button class="secondary-btn" id="saveRoutine">حفظ والعودة للروتينات</button>
      <button class="primary-btn" id="finishBtn">متابعة إلى المراجعة</button>
    </div>
  `;

  document.getElementById("backRoutines").addEventListener("click",()=>{renderRoutines();footerSafeTop()});

  document.querySelectorAll('#taskList input[type="checkbox"]').forEach(input=>{
    input.addEventListener("change",()=>{
      const task=input.dataset.task;
      if(input.checked){
        if(!saved.tasks.includes(task)) saved.tasks.push(task);
      }else{
        saved.tasks=saved.tasks.filter(x=>x!==task);
      }
      renderTasks(key);
      window.scrollTo({top:0,behavior:"smooth"});
    });
  });

  document.getElementById("addCustom").addEventListener("click",()=>{
    const input=document.getElementById("customInput");
    const value=input.value.trim();
    if(!value){toast("اكتبي المهمة أولًا.");return;}
    if(!saved.custom.includes(value) && !saved.tasks.includes(value)) saved.custom.push(value);
    renderTasks(key);
    setTimeout(()=>document.getElementById("customInput")?.focus(),50);
  });
  document.getElementById("customInput").addEventListener("keydown",e=>{
    if(e.key==="Enter") document.getElementById("addCustom").click();
  });

  document.querySelectorAll("[data-custom-index]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      saved.custom.splice(Number(btn.dataset.customIndex),1);
      renderTasks(key);
    });
  });

  document.getElementById("saveRoutine").addEventListener("click",()=>{renderRoutines();footerSafeTop()});
  document.getElementById("finishBtn").addEventListener("click",()=>{
    if(totalSelected()===0){toast("اختاري مهمة واحدة على الأقل أولًا.");return;}
    renderCheckout();footerSafeTop();
  });
}

function renderCheckout(){
  const active=Object.entries(state.routines).filter(([_,r])=>r.tasks.length||r.custom.length);
  app.innerHTML = `
    <div class="topbar">
      <button class="back" id="backChoose">→ العودة للاختيارات</button>
      <div class="selected-child">${esc(state.childName)} · ${arNum(state.childAge)} سنوات</div>
    </div>
    <div class="progress"><div style="width:100%"></div></div>

    <div class="card checkout-card">
      <div class="summary-head">
        <h2>✨ مراجعة طلبك</h2>
        <span class="child-pill">${arNum(totalSelected())} مهام مختارة</span>
      </div>

      <div class="summary-routine">
        <h3>بيانات الطفل</h3>
        <ul>
          <li>الاسم: <strong>${esc(state.childName)}</strong></li>
          <li>العمر: <strong>${arNum(state.childAge)} سنوات</strong></li>
        </ul>
      </div>

      ${active.map(([key,selected])=>{
        const routine=DATA[key];
        return `
        <div class="summary-routine">
          <h3>${routine.icon} ${routine.title}</h3>
          <ul>
            ${selected.tasks.map((t,i)=>`<li>${arNum(i+1)}. ${esc(t)}</li>`).join("")}
            ${selected.custom.map(t=>`<li class="custom">+ ${esc(t)} <span>(مهمة مضافة)</span></li>`).join("")}
          </ul>
        </div>
      `}).join("")}

      <div class="reminder">
        💛 <strong>قبل الإرسال:</strong> إذا اخترتِ صورة للطفل، فهذه هي الصورة الأصلية التي سنستخدمها لتحويله إلى شخصية كرتونية داخل الميني آب.
        <br><br>
        <strong>أفضل صورة:</strong> الوجه فقط، واضح ومن الأمام، بإضاءة جيدة، مع خلفية مختلفة بوضوح عن لون الوجه والشعر.
        تجنبي الخلفية السوداء مع الشعر الأسود، الصور الداكنة، أو الصور التي يظهر فيها الجسم كاملًا.
      </div>

      <div class="share-note">
        📲 <strong>معلومة مهمة عن واتساب:</strong> المتصفح لا يسمح للموقع بإرسال صورة إلى واتساب في الخلفية بدون تأكيد منك.
        لذلك على الموبايل سيظهر لكِ نظام المشاركة، اختاري واتساب ثم اضغطي إرسال. سنجهز لكِ <strong>صورة الطلب</strong> والصورة الأصلية للطفل معًا عندما يدعم الجهاز ذلك.
      </div>

      <div class="actions">
        <button class="ghost-btn" id="editBtn">تعديل الاختيارات</button>
        <button class="primary-btn" id="shareBtn">إرسال الطلب عبر واتساب 📲</button>
      </div>
    </div>
  `;

  document.getElementById("backChoose").addEventListener("click",()=>{renderRoutines();footerSafeTop()});
  document.getElementById("editBtn").addEventListener("click",()=>{renderRoutines();footerSafeTop()});
  document.getElementById("shareBtn").addEventListener("click",async ()=>{
    const btn=document.getElementById("shareBtn");
    btn.disabled=true;
    btn.textContent="جاري تجهيز الطلب…";
    try{
      await shareOrder();
    }finally{
      btn.disabled=false;
      btn.textContent="إرسال الطلب عبر واتساب 📲";
    }
  });
}

renderHome();
