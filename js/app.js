const DB_NAME = "smart-shopping-db";
const STORE = "items";
const LANG_KEY = "smart-shopping-language";
const THEME_KEY = "smart-shopping-theme";
let db;
let items = [];
let selectedPhoto = null;
let currentLang = localStorage.getItem(LANG_KEY) || "pt";
let toastTimer;

const translations = {
pt:{tagline:"Sua compra, sob controle.",yourList:"SUA LISTA",shoppingList:"Lista de compras",subtitle:"Organize seus produtos e acompanhe os gastos.",clearBought:"Limpar comprados",totalPlanned:"Total geral",allItems:"Todos os produtos",inCart:"No carrinho",stillToBuy:"Falta comprar",shoppingProgress:"Progresso das compras",newProduct:"NOVO PRODUTO",addToList:"Adicionar à lista",addPhoto:"Adicionar foto",productName:"Nome do produto",category:"Categoria",quantity:"Quantidade",unit:"Unidade",unitPrice:"Preço unitário",itemSubtotal:"Subtotal do item",addProduct:"Adicionar produto",yourItems:"Seus produtos",search:"Buscar produto...",toBuy:"Lista",cart:"Carrinho",emptyPending:"Nenhum produto pendente. Adicione algo à sua lista!",emptyCart:"Seu carrinho ainda está vazio.",localData:"Seus dados ficam neste dispositivo.",catGroceries:"Mercearia",catProduce:"Hortifruti",catMeat:"Carnes",catDairy:"Laticínios",catDrinks:"Bebidas",catCleaning:"Limpeza",catPersonal:"Higiene",catOther:"Outros",unitPack:"pacote",unitBox:"caixa",products:"produtos",product:"produto",bought:"Comprado",putInCart:"No carrinho",edit:"Editar",remove:"Excluir",confirmDelete:"Excluir este produto?",confirmClear:"Remover todos os produtos do carrinho?",nothingToClear:"Não há produtos comprados.",saved:"Produto atualizado!",added:"Produto adicionado!",deleted:"Produto excluído.",cleared:"Carrinho limpo.",photo:"Foto",noName:"Informe o nome do produto.",badPrice:"Informe um preço válido.",editTitle:"Salvar alterações",cancel:"Cancelar",updated:"Alterações salvas."},
en:{tagline:"Your shopping, under control.",yourList:"YOUR LIST",shoppingList:"Shopping list",subtitle:"Organize your items and keep track of spending.",clearBought:"Clear purchased",totalPlanned:"Grand total",allItems:"All items",inCart:"In cart",stillToBuy:"Left to buy",shoppingProgress:"Shopping progress",newProduct:"NEW ITEM",addToList:"Add to your list",addPhoto:"Add photo",productName:"Product name",category:"Category",quantity:"Quantity",unit:"Unit",unitPrice:"Unit price",itemSubtotal:"Item subtotal",addProduct:"Add item",yourItems:"Your items",search:"Search products...",toBuy:"To buy",cart:"Cart",emptyPending:"No pending items. Add something to your list!",emptyCart:"Your cart is still empty.",localData:"Your data stays on this device.",catGroceries:"Groceries",catProduce:"Produce",catMeat:"Meat",catDairy:"Dairy",catDrinks:"Drinks",catCleaning:"Cleaning",catPersonal:"Personal care",catOther:"Other",unitPack:"pack",unitBox:"box",products:"items",product:"item",bought:"Purchased",putInCart:"In cart",edit:"Edit",remove:"Delete",confirmDelete:"Delete this item?",confirmClear:"Remove all items from your cart?",nothingToClear:"There are no purchased items.",saved:"Item updated!",added:"Item added!",deleted:"Item deleted.",cleared:"Cart cleared.",photo:"Photo",noName:"Enter a product name.",badPrice:"Enter a valid price.",editTitle:"Save changes",cancel:"Cancel",updated:"Changes saved."},
es:{tagline:"Tus compras, bajo control.",yourList:"TU LISTA",shoppingList:"Lista de compras",subtitle:"Organiza tus productos y controla tus gastos.",clearBought:"Limpiar comprados",totalPlanned:"Total general",allItems:"Todos los productos",inCart:"En el carrito",stillToBuy:"Falta comprar",shoppingProgress:"Progreso de compra",newProduct:"NUEVO PRODUCTO",addToList:"Añadir a la lista",addPhoto:"Añadir foto",productName:"Nombre del producto",category:"Categoría",quantity:"Cantidad",unit:"Unidad",unitPrice:"Precio unitario",itemSubtotal:"Subtotal del producto",addProduct:"Añadir producto",yourItems:"Tus productos",search:"Buscar producto...",toBuy:"Lista",cart:"Carrito",emptyPending:"No hay productos pendientes. ¡Añade algo a tu lista!",emptyCart:"Tu carrito todavía está vacío.",localData:"Tus datos permanecen en este dispositivo.",catGroceries:"Despensa",catProduce:"Frutas y verduras",catMeat:"Carnes",catDairy:"Lácteos",catDrinks:"Bebidas",catCleaning:"Limpieza",catPersonal:"Higiene",catOther:"Otros",unitPack:"paquete",unitBox:"caja",products:"productos",product:"producto",bought:"Comprado",putInCart:"En el carrito",edit:"Editar",remove:"Eliminar",confirmDelete:"¿Eliminar este producto?",confirmClear:"¿Quitar todos los productos del carrito?",nothingToClear:"No hay productos comprados.",saved:"¡Producto actualizado!",added:"¡Producto añadido!",deleted:"Producto eliminado.",cleared:"Carrito limpiado.",photo:"Foto",noName:"Escribe el nombre del producto.",badPrice:"Introduce un precio válido.",editTitle:"Guardar cambios",cancel:"Cancelar",updated:"Cambios guardados."}
};
const categoryKeys = {groceries:"catGroceries",produce:"catProduce",meat:"catMeat",dairy:"catDairy",drinks:"catDrinks",cleaning:"catCleaning",personal:"catPersonal",other:"catOther"};
const $ = id => document.getElementById(id);
const t = key => translations[currentLang][key] || key;
const locale = () => currentLang === "pt" ? "pt-BR" : currentLang === "es" ? "es-ES" : "en-US";
const currency = value => new Intl.NumberFormat(locale(),{style:"currency",currency:"BRL"}).format(Number(value)||0);
const number = value => new Intl.NumberFormat(locale(),{maximumFractionDigits:2}).format(Number(value)||0);

function openDB(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>{const database=request.result;if(!database.objectStoreNames.contains(STORE))database.createObjectStore(STORE,{keyPath:"id"});};
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });
}
function transaction(mode="readonly"){return db.transaction(STORE,mode).objectStore(STORE);}
function getAll(){return new Promise((resolve,reject)=>{const r=transaction().getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function saveItem(item){return new Promise((resolve,reject)=>{const r=transaction("readwrite").put(item);r.onsuccess=resolve;r.onerror=()=>reject(r.error);});}
function deleteItem(id){return new Promise((resolve,reject)=>{const r=transaction("readwrite").delete(id);r.onsuccess=resolve;r.onerror=()=>reject(r.error);});}
function moneyTotals(){
  const bought=items.filter(i=>i.bought).reduce((s,i)=>s+i.price*i.quantity,0);
  const pending=items.filter(i=>!i.bought).reduce((s,i)=>s+i.price*i.quantity,0);
  return {bought,pending,all:bought+pending};
}
function render(){
  const totals=moneyTotals(), bought=items.filter(i=>i.bought), pending=items.filter(i=>!i.bought);
  $("grandTotal").textContent=currency(totals.all);$("cartTotal").textContent=currency(totals.bought);$("remainingTotal").textContent=currency(totals.pending);
  $("cartCount").textContent=`${bought.length} ${t(bought.length===1?"product":"products")}`;
  $("remainingCount").textContent=`${pending.length} ${t(pending.length===1?"product":"products")}`;
  $("itemCount").textContent=`${items.length} ${t(items.length===1?"product":"products")}`;
  $("pendingBadge").textContent=pending.length;$("boughtBadge").textContent=bought.length;
  const pct=items.length?Math.round(bought.length/items.length*100):0;$("progressText").textContent=`${pct}%`;$("progressBar").style.width=`${pct}%`;
  const q=$("searchInput").value.trim().toLocaleLowerCase(locale());
  const filtered=items.filter(i=>i.name.toLocaleLowerCase(locale()).includes(q));
  renderGroup("pendingItems","pendingEmpty",filtered.filter(i=>!i.bought));
  renderGroup("boughtItems","boughtEmpty",filtered.filter(i=>i.bought));
}
function renderGroup(containerId,emptyId,list){
  const container=$(containerId);container.replaceChildren();
  $(emptyId).hidden=list.length>0;
  list.forEach(item=>{
    const node=$("itemTemplate").content.firstElementChild.cloneNode(true);
    const image=node.querySelector(".product-image");
    if(item.photo){const img=document.createElement("img");img.src=item.photo;img.alt=item.name;image.append(img);}
    else image.textContent="🛍️";
    node.querySelector(".item-name").textContent=item.name;
    node.querySelector(".item-meta").textContent=`${number(item.quantity)} ${item.unit} · ${t(categoryKeys[item.category]||"catOther")}`;
    node.querySelector(".item-unit-price").textContent=`${currency(item.price)} / ${item.unit}`;
    node.querySelector(".item-subtotal").textContent=currency(item.price*item.quantity);
    const toggle=node.querySelector(".toggle-cart");toggle.textContent=item.bought?"↶ "+t("toBuy"):"✓ "+t("putInCart");
    toggle.addEventListener("click",async()=>{item.bought=!item.bought;await saveItem(item);await refresh();});
    node.querySelector(".edit-item").addEventListener("click",()=>editItem(item));
    node.querySelector(".delete-item").addEventListener("click",async()=>{if(confirm(t("confirmDelete"))){await deleteItem(item.id);await refresh();showToast(t("deleted"));}});
    container.append(node);
  });
}
async function refresh(){items=await getAll();render();}
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);}
function applyLanguage(){
  document.documentElement.lang=currentLang==="pt"?"pt-BR":currentLang==="es"?"es-ES":"en";
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[currentLang][key])el.textContent=t(key);});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
  $("languageSelect").value=currentLang;$("currencyPrefix").textContent="R$";
  const categorySelect=$("productCategory");[...categorySelect.options].forEach(o=>{if(o.dataset.i18n)o.textContent=t(o.dataset.i18n);});
  const unitSelect=$("productUnit");[...unitSelect.options].forEach(o=>{if(o.dataset.i18n)o.textContent=t(o.dataset.i18n);});
  render();updateSubtotal();
}
function updateSubtotal(){const q=Number($("productQuantity").value)||0,p=Number($("productPrice").value)||0;$("formSubtotal").textContent=currency(q*p);}
function resetForm(){ $("productForm").reset();$("productQuantity").value=1;selectedPhoto=null;$("photoPreview").textContent="＋";$("productForm").dataset.editId="";updateSubtotal();}
function readPhoto(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
async function editItem(item){
  $("productName").value=item.name;$("productCategory").value=item.category;$("productQuantity").value=item.quantity;$("productUnit").value=item.unit;$("productPrice").value=item.price;
  selectedPhoto=item.photo||null;$("photoPreview").innerHTML="";
  if(selectedPhoto){const img=document.createElement("img");img.src=selectedPhoto;$("photoPreview").append(img);}else $("photoPreview").textContent="＋";
  $("productForm").dataset.editId=item.id;updateSubtotal();$("productName").focus();$("productForm").scrollIntoView({behavior:"smooth",block:"center"});
}
$("productForm").addEventListener("submit",async e=>{
  e.preventDefault();const name=$("productName").value.trim(),quantity=Number($("productQuantity").value),price=Number($("productPrice").value);
  if(!name){showToast(t("noName"));return;}if(!Number.isFinite(price)||price<0){showToast(t("badPrice"));return;}
  const id=$("productForm").dataset.editId||crypto.randomUUID();
  const previous=items.find(i=>i.id===id);
  const item={id,name,category:$("productCategory").value,quantity,unit:$("productUnit").value,price,photo:selectedPhoto,bought:previous?.bought||false,createdAt:previous?.createdAt||Date.now()};
  await saveItem(item);resetForm();await refresh();showToast(previous?t("updated"):t("added"));
});
$("productPhoto").addEventListener("change",async e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(!file.type.startsWith("image/"))return;
  // Resize/compress photos before storing them in IndexedDB.
  const data=await readPhoto(file);const img=new Image();img.onload=()=>{
    const max=700,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement("canvas");
    canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    selectedPhoto=canvas.toDataURL("image/jpeg",.78);$("photoPreview").innerHTML=`<img src="${selectedPhoto}" alt="">`;
  };img.src=data;
});
["productQuantity","productPrice"].forEach(id=>$(id).addEventListener("input",updateSubtotal));
$("searchInput").addEventListener("input",render);
$("languageSelect").addEventListener("change",e=>{currentLang=e.target.value;localStorage.setItem(LANG_KEY,currentLang);applyLanguage();});
$("themeButton").addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem(THEME_KEY,next);$("themeButton").textContent=next==="dark"?"☀":"☾";});
$("clearBoughtButton").addEventListener("click",async()=>{const bought=items.filter(i=>i.bought);if(!bought.length){showToast(t("nothingToClear"));return;}if(confirm(t("confirmClear"))){for(const item of bought)await deleteItem(item.id);await refresh();showToast(t("cleared"));}});
(async()=>{
  try{db=await openDB();await refresh();}catch(err){console.error(err);showToast("Storage unavailable");}
  const savedTheme=localStorage.getItem(THEME_KEY)||"light";document.documentElement.dataset.theme=savedTheme;$("themeButton").textContent=savedTheme==="dark"?"☀":"☾";
  $("languageSelect").value=currentLang;applyLanguage();
  if("serviceWorker" in navigator && location.protocol!=="file:"){navigator.serviceWorker.register("./service-worker.js").catch(console.error);}
})();
