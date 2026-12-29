import "../common.js"; 
document.getElementById("app")!.innerHTML=`<button class="btn btn-primary" id="b" shaine="probe" shaine-contrast="off">保存</button><button class="btn btn-primary" aria-busy="true" id="bl" shaine="probe" shaine-contrast="off">読込</button><input class="input" id="i" value="abc" shaine="probe" shaine-contrast="off"><input class="input input-error" id="ie" value="abc" shaine="probe" shaine-contrast="off"><div class="card border" id="c" shaine="probe" shaine-contrast="off">カード</div>`;
(window as any).rerender=()=>{document.getElementById("b")!.textContent="更新後"};
