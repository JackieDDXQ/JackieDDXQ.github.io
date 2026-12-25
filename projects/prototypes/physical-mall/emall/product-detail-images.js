/* Local, cancelable image preview. No upload endpoints or persistence. */
(() => {
    const modal=document.getElementById('imageUploadModal'),input=document.getElementById('detail-image-file');
    const preview=document.getElementById('previewImage'),apply=modal.querySelector('.modal-footer .btn-success');
    const feedback=document.createElement('p');feedback.className='detail-demo-note';feedback.setAttribute('role','status');modal.querySelector('.modal-body').append(feedback);
    const containers={carousel:document.getElementById('detailCarouselContainer'),detail:document.getElementById('detailImageContainer')};
    const labels={carousel:'轮播图',detail:'详情图'},limits={carousel:9,detail:20},notes={},owned=new Set();
    let type='carousel',pending=null,version=0;
    const reset=()=>{version++;if(pending)URL.revokeObjectURL(pending.url);pending=null;input.value='';preview.removeAttribute('src');preview.style.display='none';apply.disabled=true;feedback.textContent='';};
    const refresh=kind=>{
        containers[kind].querySelectorAll('.image').forEach((item,index)=>{
            item.querySelectorAll('.primary-badge').forEach(b=>b.remove());
            if(kind==='carousel'&&index===0){const badge=document.createElement('span');badge.className='primary-badge';badge.textContent='封面';item.append(badge);}
            item.querySelectorAll('button').forEach(button=>button.setAttribute('aria-label',(button.classList.contains('delete')?'删除':'设为封面')+' '+labels[kind]+'第 '+(index+1)+' 张'));
        });
    };
    for(const [kind,container] of Object.entries(containers)){
        container.tabIndex=0;container.setAttribute('role','region');container.setAttribute('aria-label',labels[kind]+'本页预览，可横向滚动');
        const note=document.createElement('p');note.className='detail-demo-note';note.setAttribute('role','status');container.after(note);notes[kind]=note;
        const trigger=container.querySelector('.upload');trigger.tabIndex=0;trigger.setAttribute('role','button');trigger.setAttribute('aria-label','添加'+labels[kind]);
        trigger.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();trigger.click();}});refresh(kind);
    }
    window.openImageUploadModal=kind=>{reset();type=kind;modal.querySelector('.modal-title').textContent='添加'+labels[kind]+'预览';modal.classList.add('show');};
    window.closeImageUploadModal=()=>{reset();modal.classList.remove('show');};
    new MutationObserver(()=>{if(!modal.classList.contains('show'))reset();}).observe(modal,{attributes:true,attributeFilter:['class']});
    input.addEventListener('change',async()=>{
        const file=input.files[0];version++;const token=version;
        if(pending)URL.revokeObjectURL(pending.url);pending=null;apply.disabled=true;preview.style.display='none';preview.removeAttribute('src');
        if(!file)return;
        if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){feedback.textContent='请选择不超过 5MB 的 JPG 或 PNG 图片。';return;}
        const url=URL.createObjectURL(file),image=new Image();image.src=url;feedback.textContent='正在读取本地图片…';
        try{await image.decode();}catch{URL.revokeObjectURL(url);if(token===version)feedback.textContent='无法读取图片，请选择有效的 JPG 或 PNG 文件。';return;}
        if(token!==version){URL.revokeObjectURL(url);return;}
        pending={url,name:file.name};preview.src=url;preview.alt=file.name;preview.style.display='block';apply.disabled=false;feedback.textContent='已读取 '+file.name+'，尚未添加；取消不会改变现有图片。';
    });
    window.confirmUpload=()=>{
        if(!pending)return;
        const container=containers[type];
        if(container.querySelectorAll('.image').length>=limits[type]){feedback.textContent=labels[type]+'最多 '+limits[type]+' 张，请先移除已有图片。';return;}
        const item=document.createElement('div');item.className='carousel-item image';const image=new Image();image.src=pending.url;image.alt=pending.name;item.append(image);
        const actions=document.createElement('div');actions.className='image-actions';
        if(type==='carousel'){const cover=document.createElement('button');cover.type='button';cover.className='action-btn';cover.textContent='封面';cover.addEventListener('click',()=>window.setAsCover(cover));actions.append(cover);}
        const kind=type,remove=document.createElement('button');remove.type='button';remove.className='action-btn delete';remove.textContent='删除';remove.addEventListener('click',()=>window.removeDetailImage(remove,kind));actions.append(remove);item.append(actions);
        container.insertBefore(item,container.querySelector('.upload'));owned.add(pending.url);pending=null;refresh(type);notes[type].textContent='已添加到本页预览，未上传或发布；刷新会恢复样例。';window.closeImageUploadModal();
    };
    window.setAsCover=button=>{const item=button.closest('.image'),container=containers.carousel;container.insertBefore(item,container.firstElementChild);refresh('carousel');button.focus();notes.carousel.textContent='封面已在本页更新，未保存或发布。';};
    window.removeDetailImage=(button,kind)=>{
        const container=containers[kind],item=button.closest('.image');
        if(kind==='carousel'&&container.querySelectorAll('.image').length<=1){notes[kind].textContent='轮播图至少保留一张图片。';return;}
        const url=item.querySelector('img').src;if(owned.delete(url))URL.revokeObjectURL(url);item.remove();refresh(kind);container.querySelector('.upload').focus();notes[kind].textContent='已移除本页图片，未修改已发布商品。';
    };
    window.addEventListener('pagehide',event=>{if(!event.persisted){reset();owned.forEach(url=>URL.revokeObjectURL(url));}});
    apply.disabled=true;
})();
