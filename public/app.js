const pages = ["home", "chat", "tools", "history", "saved"];
const crumbNames = {home:"Overview",chat:"AI Chat",tools:"AI Tools",history:"Recent Chats",saved:"Saved Content"};
const sidebar = document.getElementById("sidebar");
const toast = document.getElementById("toast");
let history = [];
let busy = false;

function showToast(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(()=>toast.classList.remove("show"),2600);
}
function navigate(page){
  if(!pages.includes(page)) page = "home";
  document.querySelectorAll(".page").forEach(el=>el.classList.remove("active-page"));
  document.getElementById(`page-${page}`).classList.add("active-page");
  document.querySelectorAll(".nav-item").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  document.getElementById("pageCrumb").textContent = crumbNames[page];
  sidebar.classList.remove("open");
  if(page==="chat") setTimeout(()=>document.getElementById("messageInput").focus(),100);
}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>navigate(el.dataset.page)));
document.querySelectorAll("[data-tool]").forEach(el=>el.addEventListener("click",()=>{
  if(el.dataset.tool==="chat") navigate("chat");
  else showToast("Yeh feature Phase 2 mein develop hoga.");
}));
document.getElementById("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
document.getElementById("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
document.getElementById("newChat").addEventListener("click",()=>{
  history=[]; document.getElementById("chatMessages").innerHTML="";
  showWelcome(); showToast("New chat started");
});
function showWelcome(){
  const box=document.createElement("div"); box.className="welcome-message"; box.id="welcomeMessage";
  box.innerHTML='<div class="welcome-icon">✦</div><h2>Namaste, Ashish!</h2><p>Main BIJHO CREATE AI hoon. Aaj hum kya banayein?</p><div class="suggestions"><button>Ek website ka idea do</button><button>HTML code samjhao</button><button>Ek professional message likho</button></div>';
  document.getElementById("chatMessages").appendChild(box);
  box.querySelectorAll(".suggestions button").forEach(btn=>btn.addEventListener("click",()=>sendMessage(btn.textContent)));
}
document.querySelectorAll(".suggestions button").forEach(btn=>btn.addEventListener("click",()=>sendMessage(btn.textContent)));
function addBubble(text,role,extra=""){
  const el=document.createElement("div");
  el.className=`chat-bubble ${role} ${extra}`;
  el.textContent=text;
  document.getElementById("chatMessages").appendChild(el);
  document.getElementById("chatMessages").scrollTop=999999;
  return el;
}
async function sendMessage(forcedText){
  if(busy)return;
  const input=document.getElementById("messageInput");
  const message=(forcedText ?? input.value).trim();
  if(!message)return;
  input.value="";
  document.getElementById("welcomeMessage")?.remove();
  addBubble(message,"user");
  const typing=addBubble("BIJHO CREATE AI is thinking…","ai");
  busy=true; document.getElementById("sendBtn").disabled=true;
  try{
    const response=await fetch("/api/chat",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message,history})
    });
    const data=await response.json();
    typing.remove();
    if(!response.ok) throw new Error(data.error||"Request failed");
    addBubble(data.reply,"ai");
    history.push({role:"user",text:message},{role:"model",text:data.reply});
    history=history.slice(-12);
  }catch(error){
    typing.remove();
    addBubble(error.message||"Kuch galat hua. Dobara try karein.","ai","error");
  }finally{
    busy=false;document.getElementById("sendBtn").disabled=false;input.focus();
  }
}
document.getElementById("chatForm").addEventListener("submit",e=>{e.preventDefault();sendMessage();});
document.getElementById("messageInput").addEventListener("keydown",e=>{
  if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}
});
fetch("/api/health").then(r=>r.json()).then(data=>{
  if(!data.aiConfigured) showToast("Gemini API key set karne ke baad AI Chat chalega.");
}).catch(()=>{});
