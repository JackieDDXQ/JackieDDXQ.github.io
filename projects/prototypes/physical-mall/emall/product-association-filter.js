/* Filter only the existing association samples; never fetch or publish data. */
(() => {
    for (const [id,columns,label] of [['brandModal',[1,2],'品牌'],['storeModal',[1,2],'门店'],['benefitModal',[2,1],'权益']]) {
        const modal=document.getElementById(id),search=modal.querySelector('.modal-search');
        const fields=[...search.querySelectorAll('input')];
        const table=modal.querySelector('.modal-table'),rows=[...table.tBodies[0].rows];
        const suffix=id==='brandModal'?'Brand':id==='storeModal'?'Store':'Benefit';
        const opener=document.querySelector(`[onclick="open${suffix}Modal()"]`),panel=opener.closest('.detail-panel');
        const code=row=>row.cells[1].textContent.trim();
        const sourceRows=new Map([...panel.querySelectorAll('tbody tr')].map(row=>[row.cells[0].textContent.trim(),row.cloneNode(true)]));
        let accepted=new Set(id==='brandModal'?[panel.querySelectorAll('.info-value')[1].textContent.trim()]:sourceRows.keys());
        const pending=modal.querySelector(id==='brandModal'?'#brandSelectedText':id==='storeModal'?'#storeSelectedText':'.benefit-selected-section');
        const renderPending=()=>{
            pending.replaceChildren();
            const chosen=rows.filter(row=>row.querySelector('input').checked);
            if(!chosen.length)pending.textContent='尚未选择'+label;
            chosen.forEach(row=>{
                const tag=document.createElement('span');tag.className='association-choice';tag.textContent=code(row)+' · '+row.cells[2].textContent.trim();
                const remove=document.createElement('button');remove.type='button';remove.textContent='移除';remove.setAttribute('aria-label','移除待选'+label+' '+code(row));
                remove.addEventListener('click',()=>{row.querySelector('input').checked=false;sync();modal.querySelector('.modal-footer .btn-success').focus();});tag.append(remove);pending.append(tag);
            });
        };
        const header=table.querySelector('thead input[type="checkbox"]');
        const count=document.createElement('p');count.className='detail-demo-note association-count';count.setAttribute('role','status');
        modal.querySelector('.modal-pagination').replaceWith(count);
        const empty=document.createElement('p');empty.className='detail-demo-note association-empty';empty.hidden=true;empty.textContent='没有符合条件的'+label+'样例。请调整条件或重置筛选。';table.parentElement.before(empty);
        const sync=()=>{
            const visible=rows.filter(row=>!row.hidden);
            if(header){
                const selected=visible.filter(row=>row.querySelector('input').checked).length;
                header.checked=visible.length>0&&selected===visible.length;
                header.indeterminate=selected>0&&selected<visible.length;
                header.disabled=!visible.length;
            }
            const chosen=rows.filter(row=>row.querySelector('input').checked).length;
            count.textContent=`显示 ${visible.length} / ${rows.length} 条${label}样例，已选 ${chosen} 条（含筛选外选择）。仅筛选当前样例，无其他分页数据。`;
            renderPending();
        };
        const filter=()=>{
            rows.forEach(row=>{row.hidden=!fields.every((field,i)=>row.cells[columns[i]].textContent.toLowerCase().includes(field.value.trim().toLowerCase()));});
            empty.hidden=rows.some(row=>!row.hidden);sync();
        };
        search.querySelector('.btn-success').addEventListener('click',filter);
        search.querySelector('.btn-cancel').addEventListener('click',()=>{fields.forEach(field=>field.value='');filter();});
        fields.forEach(field=>field.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();filter();}}));
        rows.forEach(row=>{
            const input=row.querySelector('input');input.setAttribute('aria-label','选择'+label+' '+row.cells[1].textContent.trim()+' '+row.cells[2].textContent.trim());
            input.addEventListener('change',sync);
        });
        if(header){
            header.removeAttribute('onchange');header.setAttribute('aria-label','全选当前筛选结果');
            header.addEventListener('change',()=>{
                rows.filter(row=>!row.hidden).forEach(row=>row.querySelector('input').checked=header.checked);
                if(id==='storeModal')window.selectStore();
                sync();
            });
        }
        // Existing remove/clear handlers run first; refresh selection counts afterwards.
        modal.addEventListener('click',event=>{if(event.target.closest('button,.tag-close'))sync();});
        const note=document.createElement('p');note.className='detail-demo-note';note.setAttribute('role','status');note.hidden=true;panel.append(note);
        const announce=()=>{note.hidden=false;note.textContent=label+'关联已更新到本页预览，未保存或发布。刷新会恢复样例；未提供的门店信息不会自动补全。';};
        const renderMain=()=>{
            const selected=rows.filter(row=>accepted.has(code(row)));
            if(id==='brandModal'){
                const row=selected[0],items=panel.querySelectorAll('.info-item');
                [row?.cells[2].textContent||'未关联',row?code(row):'—',row?.cells[3].textContent||'—','本页预览（未保存）'].forEach((value,i)=>{items[i].querySelector('.info-value,.status-badge').textContent=value;});
                const badge=items[2].querySelector('.status-badge');badge.classList.toggle('status-online',!!row&&row.cells[3].textContent.trim()==='启用');badge.classList.toggle('status-offline',!row||row.cells[3].textContent.trim()!=='启用');
                return;
            }
            const tbody=panel.querySelector('tbody');tbody.replaceChildren();
            selected.forEach(row=>{
                let output=sourceRows.get(code(row))?.cloneNode(true);
                if(!output){
                    output=document.createElement('tr');
                    const values=id==='storeModal'?[code(row),row.cells[2].textContent,row.cells[3].textContent,'未提供',row.cells[4].textContent,'本页预览（未保存）']:Array.from(row.cells).slice(1,6).map(cell=>cell.textContent);
                    values.forEach(value=>{const cell=document.createElement('td');cell.textContent=value;output.append(cell);});output.append(document.createElement('td'));
                }
                const action=output.lastElementChild;action.replaceChildren();const button=document.createElement('button');button.type='button';button.className='btn btn-cancel btn-sm';button.textContent='移除本页关联';button.setAttribute('aria-label','移除'+label+'关联 '+code(row));
                button.addEventListener('click',()=>{accepted.delete(code(row));renderMain();announce();opener.focus();});action.append(button);tbody.append(output);
            });
            if(!selected.length){const row=tbody.insertRow(),cell=row.insertCell();cell.colSpan=id==='storeModal'?7:6;cell.textContent='尚未关联'+label+'，可通过上方入口选择样例。';}
        };
        window['open'+suffix+'Modal']=()=>{rows.forEach(row=>row.querySelector('input').checked=accepted.has(code(row)));fields.forEach(field=>field.value='');filter();modal.classList.add('show');};
        if(id==='brandModal')window.selectBrand=()=>sync();
        if(id==='storeModal'){
            window.selectStore=()=>sync();
            window.clearStoreSelection=()=>{rows.forEach(row=>row.querySelector('input').checked=false);sync();};
        }
        const apply=modal.querySelector('.modal-footer .btn-success');apply.textContent='应用到本页预览';
        apply.addEventListener('click',()=>{accepted=new Set(rows.filter(row=>row.querySelector('input').checked).map(code));renderMain();announce();modal.classList.remove('show');});
        rows.forEach(row=>row.querySelector('input').checked=accepted.has(code(row)));
        if(id!=='brandModal')renderMain();
        filter();
    }
})();
