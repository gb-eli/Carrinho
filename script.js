      // --- Data model ---
    const MENU = {
      burgers: [
        {id:'b1', name:'Cheeseburger', base:12.00, img:'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=1'},
        {id:'b2', name:'Big Bacon', base:16.50, img:'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?q=80&w=400&auto=format&fit=crop&ixlib=rb-4.0.3&s=2'},
      ],
      drinks: [
        {id:'d1', name:'Refrigerante', sizes:{'Pequeno':4.00,'Médio':6.00,'Grande':8.00}, flavors:['Coca','Guaraná','Fanta']},
        {id:'d2', name:'Suco', sizes:{'Médio':6.00,'Grande':8.50}, flavors:['Laranja','Uva','Maçã']},
      ],
      sides: [
        {id:'s1', name:'Batata Frita', sizes:{'Pequena':6.00,'Média':9.00,'Grande':12.00}},
        {id:'s2', name:'Nuggets 6un', sizes:{'Padrão':10.00}},
      ],
      sauces: [
        {id:'m1', name:'Ketchup', price:1.00},
        {id:'m2', name:'Maionese', price:1.50},
        {id:'m3', name:'Barbecue', price:2.00},
      ]
    };

    // Current order state
    let currentOrder = null; // {code, items: [{id,name,qty,price,modifiers:[]}]}

    // Utilities
    function money(v){return 'R$ ' + v.toFixed(2).replace('.',',');}
    function genCode(){const t=Date.now().toString(36).toUpperCase(); const r=Math.floor(Math.random()*900+100); return t+'-'+r}

    // Render product lists
    function renderMenu(){
      const bwrap = document.getElementById('products-burgers'); bwrap.innerHTML='';
      MENU.burgers.forEach(p=>{
        const div = document.createElement('div'); div.className='product';
        div.innerHTML=`<img src="${p.img}" alt="${p.name}"><div class="info"><strong>${p.name}</strong><div class="small">Selecionar tamanho e ingredientes</div></div><div class="actions"><div class="price">${money(p.base)}</div><div><button class="btn" onclick='configureBurger(${JSON.stringify(JSON.stringify(p))})'>Selecionar</button></div></div>`;
        bwrap.appendChild(div);
      });

      const dwrap = document.getElementById('products-drinks'); dwrap.innerHTML='';
      MENU.drinks.forEach(p=>{
        const div = document.createElement('div'); div.className='product';
        const priceExample = Object.values(p.sizes)[0];
        div.innerHTML=`<div style="width:64px;height:64px;background:rgba(255,255,255,0.03);border-radius:8px;display:flex;align-items:center;justify-content:center">🥤</div><div class="info"><strong>${p.name}</strong><div class="small">Tamanhos: ${Object.keys(p.sizes).join(', ')}</div></div><div class="actions"><div class="price">${money(priceExample)}</div><div><button class="btn" onclick='configureDrink(${JSON.stringify(JSON.stringify(p))})'>Selecionar</button></div></div>`;
        dwrap.appendChild(div);
      });

      const swrap = document.getElementById('products-sides'); swrap.innerHTML='';
      MENU.sides.forEach(p=>{
        const div = document.createElement('div'); div.className='product';
        const priceExample = Object.values(p.sizes)[0];
        div.innerHTML=`<div style="width:64px;height:64px;background:rgba(255,255,255,0.03);border-radius:8px;display:flex;align-items:center;justify-content:center">🍟</div><div class="info"><strong>${p.name}</strong><div class="small">Tamanhos: ${Object.keys(p.sizes).join(', ')}</div></div><div class="actions"><div class="price">${money(priceExample)}</div><div><button class="btn" onclick='configureSide(${JSON.stringify(JSON.stringify(p))})'>Selecionar</button></div></div>`;
        swrap.appendChild(div);
      });

      const mwrap = document.getElementById('products-sauces'); mwrap.innerHTML='';
      MENU.sauces.forEach(p=>{
        const div = document.createElement('div'); div.className='product';
        div.innerHTML=`<div style="width:64px;height:64px;background:rgba(255,255,255,0.03);border-radius:8px;display:flex;align-items:center;justify-content:center">🧂</div><div class="info"><strong>${p.name}</strong><div class="small">${money(p.price)}</div></div><div class="actions"><button class="btn" onclick='addSauce(${JSON.stringify(JSON.stringify(p))})'>Adicionar</button></div>`;
        mwrap.appendChild(div);
      });
    }

    // Navigation and screens
    function hideAllScreens(){['screen-home','screen-menu','screen-payment','screen-receipt','screen-consult','screen-cancel'].forEach(id=>document.getElementById(id).style.display='none');}
    function backToHome(){hideAllScreens(); document.getElementById('screen-home').style.display='block';}
    function startNewOrder(){
      currentOrder = {code: genCode(), items: [], created: new Date().toISOString(), status:'draft'};
      document.getElementById('order-code').innerText = currentOrder.code;
      document.getElementById('code-summary').innerText = currentOrder.code;
      document.getElementById('code-payment').innerText = currentOrder.code;
      renderOrderItems();
      hideAllScreens(); document.getElementById('screen-menu').style.display='block';
    }
    function showConsult(){hideAllScreens(); document.getElementById('screen-consult').style.display='block';}
    function showCancel(){hideAllScreens(); document.getElementById('screen-cancel').style.display='block';}
    function backToMenu(){hideAllScreens(); document.getElementById('screen-menu').style.display='block';}
    function backToHomeFromReceipt(){currentOrder=null; backToHome();}

    // Add products
    function configureBurger(pstr){
      const p = JSON.parse(pstr);
      const panel = createDrawer();
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center"><h3>Configurar: ${p.name}</h3><div><button class="btn secondary" onclick="closeDrawer()">Fechar</button></div></div>
        <div style="display:flex;gap:12px;margin-top:12px">
          <div style="flex:1">
            <label>Quantidade</label>
            <input id="cfg-qty" type="number" value="1" min="1">
            <label style="margin-top:8px">Tamanho</label>
            <div id="cfg-sizes" class="row"></div>
            <label style="margin-top:8px">Ingredientes (toggle)</label>
            <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">
              <div class="chip" data-ing="Alface">Alface</div>
              <div class="chip" data-ing="Tomate">Tomate</div>
              <div class="chip" data-ing="Queijo">Queijo</div>
              <div class="chip" data-ing="Bacon">Bacon</div>
              <div class="chip" data-ing="Cebola">Cebola</div>
            </div>
            <div style="margin-top:12px"><button class="btn" onclick='confirmAddBurger(${JSON.stringify(JSON.stringify(p))})'>Adicionar ao pedido</button></div>
          </div>
          <div style="width:260px;background:rgba(255,255,255,0.02);padding:10px;border-radius:10px">
            <div><strong>Base</strong></div>
            <div style="margin-top:8px">${p.name}</div>
            <div style="margin-top:8px">Preço base: ${money(p.base)}</div>
          </div>
        </div>
      `;
      // Add sizes for burgers (example: pequeno +0, medio +3, grande +5)
      const sizesDiv = panel.querySelector('#cfg-sizes');
      const sizes = [{k:'Pequeno', add:0},{k:'Médio', add:3},{k:'Grande', add:5}];
      sizes.forEach(s=>{ const b=document.createElement('div'); b.className='chip'; b.innerText=s.k + (s.add?(' +' + money(s.add)): ''); b.dataset.add=s.add; b.onclick=()=>{ [...sizesDiv.children].forEach(c=>c.style.border='1px solid rgba(255,255,255,0.04)'); b.style.border='2px solid var(--accent)'; b.dataset.selected='1'}; sizesDiv.appendChild(b)});

      // ingredient toggles
      panel.querySelectorAll('.chip[data-ing]').forEach(ch=>{
        ch.onclick = ()=> ch.classList.toggle('active');
      });

      document.body.appendChild(panel);
    }

    function confirmAddBurger(pstr){
      const p = JSON.parse(pstr);
      const qty = Number(document.getElementById('cfg-qty').value) || 1;
      const sizeEl = [...document.querySelectorAll('#cfg-sizes .chip')].find(c=>c.dataset.selected==='1');
      const sizeName = sizeEl? sizeEl.innerText.split(' +')[0] : 'Pequeno';
      const sizeAdd = sizeEl? Number(sizeEl.dataset.add):0;
      const ingredients = [...document.querySelectorAll('.chip.active')].map(c=>c.dataset.ing);
      const price = p.base + sizeAdd + (ingredients.includes('Bacon')?2:0);
      addItemToOrder({type:'burger', code:p.id, name:p.name + ' ('+sizeName+')', qty, price, modifiers:ingredients});
      closeDrawer();
    }

    function configureDrink(pstr){
      const p = JSON.parse(pstr);
      const panel = createDrawer();
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center"><h3>Configurar: ${p.name}</h3><div><button class="btn secondary" onclick="closeDrawer()">Fechar</button></div></div>
        <div style="display:flex;gap:12px;margin-top:12px">
          <div style="flex:1">
            <label>Quantidade</label>
            <input id="cfg-qty" type="number" value="1" min="1">
            <label style="margin-top:8px">Tamanho</label>
            <div id="cfg-drink-sizes" class="row"></div>
            <label style="margin-top:8px">Sabor</label>
            <select id="cfg-flavor" style="width:100%;padding:8px;border-radius:8px;background:transparent;color:#fff;border:1px solid rgba(255,255,255,0.04)">
            </select>
            <div style="margin-top:12px"><button class="btn" onclick='confirmAddDrink(${JSON.stringify(JSON.stringify(p))})'>Adicionar ao pedido</button></div>
          </div>
          <div style="width:260px;background:rgba(255,255,255,0.02);padding:10px;border-radius:10px">
            <div><strong>Base</strong></div>
            <div style="margin-top:8px">${p.name}</div>
          </div>
        </div>
      `;
      const sizesDiv = panel.querySelector('#cfg-drink-sizes');
      Object.entries(p.sizes).forEach(([k,v],i)=>{ const b=document.createElement('div'); b.className='chip'; b.innerText=k + ' ' + money(v); b.dataset.value=v; b.onclick=()=>{ [...sizesDiv.children].forEach(c=>c.style.border='1px solid rgba(255,255,255,0.04)'); b.style.border='2px solid var(--accent)'; b.dataset.selected='1'}; sizesDiv.appendChild(b)});
      const sel = panel.querySelector('#cfg-flavor'); p.flavors.forEach(f=>{ const o=document.createElement('option'); o.value=f; o.innerText=f; sel.appendChild(o) });
      document.body.appendChild(panel);
    }

    function confirmAddDrink(pstr){
      const p = JSON.parse(pstr);
      const qty = Number(document.getElementById('cfg-qty').value) || 1;
      const sizeEl = [...document.querySelectorAll('#cfg-drink-sizes .chip')].find(c=>c.dataset.selected==='1');
      const sizeName = sizeEl? sizeEl.innerText.split(' R$')[0] : Object.keys(p.sizes)[0];
      const price = sizeEl? Number(sizeEl.dataset.value):Object.values(p.sizes)[0];
      const flavor = document.getElementById('cfg-flavor').value;
      addItemToOrder({type:'drink', code:p.id, name: p.name + ' ('+sizeName+' - '+flavor+')', qty, price, modifiers:[flavor]});
      closeDrawer();
    }

    function configureSide(pstr){
      const p = JSON.parse(pstr);
      const panel = createDrawer();
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center"><h3>Configurar: ${p.name}</h3><div><button class="btn secondary" onclick="closeDrawer()">Fechar</button></div></div>
        <div style="display:flex;gap:12px;margin-top:12px">
          <div style="flex:1">
            <label>Quantidade</label>
            <input id="cfg-qty" type="number" value="1" min="1">
            <label style="margin-top:8px">Tamanho</label>
            <div id="cfg-side-sizes" class="row"></div>
            <div style="margin-top:12px"><button class="btn" onclick='confirmAddSide(${JSON.stringify(JSON.stringify(p))})'>Adicionar ao pedido</button></div>
          </div>
        </div>
      `;
      const sizesDiv = panel.querySelector('#cfg-side-sizes');
      Object.entries(p.sizes).forEach(([k,v],i)=>{ const b=document.createElement('div'); b.className='chip'; b.innerText=k + ' ' + money(v); b.dataset.value=v; b.onclick=()=>{ [...sizesDiv.children].forEach(c=>c.style.border='1px solid rgba(255,255,255,0.04)'); b.style.border='2px solid var(--accent)'; b.dataset.selected='1'}; sizesDiv.appendChild(b)});
      document.body.appendChild(panel);
    }

    function confirmAddSide(pstr){
      const p = JSON.parse(pstr);
      const qty = Number(document.getElementById('cfg-qty').value) || 1;
      const sizeEl = [...document.querySelectorAll('#cfg-side-sizes .chip')].find(c=>c.dataset.selected==='1');
      const sizeName = sizeEl? sizeEl.innerText.split(' R$')[0] : Object.keys(p.sizes)[0];
      const price = sizeEl? Number(sizeEl.dataset.value):Object.values(p.sizes)[0];
      addItemToOrder({type:'side', code:p.id, name: p.name + ' ('+sizeName+')', qty, price, modifiers:[]});
      closeDrawer();
    }

    function addSauce(pstr){ const p=JSON.parse(pstr); addItemToOrder({type:'sauce', code:p.id, name:p.name, qty:1, price:p.price, modifiers:[]}) }

    // Drawer helpers
    function createDrawer(){
      closeDrawer();
      const d = document.createElement('div'); d.className='drawer'; d.id='drawer';
      return d;
    }
    function closeDrawer(){ const ex=document.getElementById('drawer'); if(ex)ex.remove(); }

    // Order operations
    function addItemToOrder(it){ if(!currentOrder) startNewOrder();
      // try merge if same name and modifiers
      const exists = currentOrder.items.find(i=>i.name===it.name && JSON.stringify(i.modifiers||[])===JSON.stringify(it.modifiers||[]));
      if(exists){ exists.qty += it.qty; }
      else currentOrder.items.push(it);
      renderOrderItems();
    }

    function renderOrderItems(){
      document.getElementById('code-summary').innerText = currentOrder? currentOrder.code : '-';
      const wrap = document.getElementById('order-items'); wrap.innerHTML='';
      if(!currentOrder || !currentOrder.items.length) { wrap.innerHTML='<div class="small">Nenhum item</div>'; updateTotals(); return }
      currentOrder.items.forEach((it,idx)=>{
        const r = document.createElement('div'); r.className='item-row';
        r.innerHTML = `<div><strong>${it.name}</strong><div class="small">${(it.modifiers||[]).join(', ')}</div></div><div style="text-align:right"><div>Qtd: <input type='number' value='${it.qty}' style='width:54px' onchange='changeQty(${idx},this.value)'></div><div style='margin-top:6px'>${money(it.price*it.qty)}</div><div style='margin-top:6px'><button class='btn secondary' onclick='removeItem(${idx})'>Remover</button></div></div>`;
        wrap.appendChild(r);
      });
      updateTotals();
    }
    function changeQty(i,v){ currentOrder.items[i].qty = Number(v)||1; renderOrderItems(); }
    function removeItem(i){ currentOrder.items.splice(i,1); renderOrderItems(); }

    function updateTotals(){
      const subtotal = currentOrder? currentOrder.items.reduce((s,it)=>s + (it.price * it.qty),0):0;
      const fee = +(subtotal * 0.05).toFixed(2);
      const total = +(subtotal + fee).toFixed(2);
      document.getElementById('subtotal').innerText = money(subtotal);
      document.getElementById('fee').innerText = money(fee);
      document.getElementById('total').innerText = money(total);
    }

    function saveDraft(){ if(!currentOrder) return alert('Nenhum pedido para salvar'); localStorage.setItem('order_'+currentOrder.code, JSON.stringify(currentOrder)); alert('Pedido salvo com código: ' + currentOrder.code); }

    // Consult
    function consultOrder(){ const code = document.getElementById('consult-code').value.trim(); if(!code) return alert('Informe o código'); const data = localStorage.getItem('order_'+code); const wrap = document.getElementById('consult-result'); if(!data) { wrap.innerHTML='<div class="small">Pedido não encontrado.</div>'; return } const order = JSON.parse(data); wrap.innerHTML = `<div style="background:rgba(255,255,255,0.02);padding:12px;border-radius:10px"><div><strong>Código</strong> ${order.code}</div><div><strong>Status</strong> ${order.status}</div><div style="margin-top:8px"><strong>Itens</strong>${order.items.map(i=>'<div>'+i.qty+'x '+i.name+' - '+money(i.price*i.qty)+'</div>').join('')}</div></div>` }

    // Cancel
    function cancelOrderByCode(){ const code = document.getElementById('cancel-code').value.trim(); if(!code) return alert('Informe o código'); const key = 'order_'+code; const data = localStorage.getItem(key); const wrap = document.getElementById('cancel-result'); if(!data) { wrap.innerHTML='<div class="small">Pedido não encontrado.</div>'; return } localStorage.removeItem(key); wrap.innerHTML='<div class="small">Pedido cancelado com sucesso.</div>' }

    // Payment flow
    function goToPayment(){ if(!currentOrder || currentOrder.items.length===0) return alert('Adicione itens antes de confirmar'); // save first
      currentOrder.status='pending_payment'; currentOrder.subtotal = currentOrder.items.reduce((s,it)=>s + (it.price * it.qty),0);
      currentOrder.fee = +(currentOrder.subtotal * 0.05).toFixed(2);
      currentOrder.total = +(currentOrder.subtotal + currentOrder.fee).toFixed(2);
      localStorage.setItem('order_'+currentOrder.code, JSON.stringify(currentOrder));
      document.getElementById('payment-items').innerHTML = currentOrder.items.map(i=>'<div>'+i.qty+'x '+i.name+' - '+money(i.price*i.qty)+'</div>').join('');
      document.getElementById('payment-total').innerText = money(currentOrder.total);
      document.getElementById('code-payment').innerText = currentOrder.code;
      hideAllScreens(); document.getElementById('screen-payment').style.display='block';
    }

    function completePayment(){ const method = document.querySelector('input[name=pay]:checked').value; currentOrder.status='paid'; currentOrder.paidAt = new Date().toISOString(); currentOrder.paymentMethod = method; localStorage.setItem('order_'+currentOrder.code, JSON.stringify(currentOrder)); renderReceipt(); hideAllScreens(); document.getElementById('screen-receipt').style.display='block'; }

    // Receipt
    function renderReceipt(){ const r = document.getElementById('receipt-area'); r.innerHTML = '';
      const header = document.createElement('div'); header.innerHTML = `<div style="display:flex;justify-content:space-between"><div><h3 style='margin:0'>Totem Demo</h3><div class='small'>Comprovante</div></div><div><strong>${currentOrder.code}</strong></div></div><div style='margin-top:8px' class='small'>Data: ${new Date(currentOrder.paidAt).toLocaleString()}</div>`;
      r.appendChild(header);
      const list = document.createElement('div'); list.style.marginTop='12px'; list.innerHTML = currentOrder.items.map(i=>`<div style='display:flex;justify-content:space-between;margin-bottom:6px'><div>${i.qty}x ${i.name}</div><div>${money(i.price*i.qty)}</div></div>`).join(''); r.appendChild(list);
      const totals = document.createElement('div'); totals.style.marginTop='12px'; totals.innerHTML = `<div style='border-top:1px dashed rgba(255,255,255,0.04);padding-top:8px'><div style='display:flex;justify-content:space-between'><div>Subtotal</div><div>${money(currentOrder.subtotal)}</div></div><div style='display:flex;justify-content:space-between'><div>Taxa</div><div>${money(currentOrder.fee)}</div></div><div style='display:flex;justify-content:space-between;font-weight:700;margin-top:6px'><div>Total</div><div>${money(currentOrder.total)}</div></div><div style='margin-top:6px'>Pagamento: ${currentOrder.paymentMethod}</div></div>`;
      r.appendChild(totals);
    }

    // PDF generation using html2canvas + jsPDF
    function downloadReceiptPDF(){
      const receipt = document.getElementById('receipt-area');
      // load libs dynamically
      const load = (src)=> new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); });
      Promise.all([
        window.html2canvas? Promise.resolve() : load('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
        window.jspdf? Promise.resolve() : load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')
      ]).then(()=>{
        html2canvas(receipt, {scale:2}).then(canvas=>{
          const imgData = canvas.toDataURL('image/png');
          const { jsPDF } = window.jspdf;
          const pdf = new jsPDF({unit:'px', format:[canvas.width, canvas.height]});
          pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
          pdf.save('comprovante_'+currentOrder.code+'.pdf');
        })
      }).catch(e=>{ alert('Erro ao gerar PDF: '+e); })
    }

    // Init
    (function init(){ renderMenu(); backToHome(); })();
