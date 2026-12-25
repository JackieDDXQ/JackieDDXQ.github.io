/* Keyboard support for this single-page demo's existing view controls. */
(() => {
    const selectors='.tab-item, .category-item, .product-card, #headerBack, #profilePage .menu-item[onclick]';
    const enhance=()=>document.querySelectorAll(selectors).forEach(control=>{
        control.tabIndex=0;control.setAttribute('role','button');
        if(control.id==='headerBack')control.setAttribute('aria-label','返回上一页');
        if(control.matches('.tab-item.active'))control.setAttribute('aria-current','page');
    });
    document.addEventListener('keydown',event=>{
        const control=event.target.closest(selectors);
        if(control&&!control.matches('button,a,input,select,textarea')&&event.target===control&&(event.key==='Enter'||event.key===' ')){event.preventDefault();control.click();}
    });
    document.addEventListener('click',event=>{const control=event.target.closest(selectors);if(control)control.focus({preventScroll:true});},true);
    const observer=new MutationObserver(enhance);
    ['productGrid','allProductGrid'].forEach(id=>{const element=document.getElementById(id);if(element)observer.observe(element,{childList:true});});
    enhance();
})();
