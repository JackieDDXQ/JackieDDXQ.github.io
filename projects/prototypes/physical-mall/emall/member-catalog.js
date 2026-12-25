/* Search the six existing local examples; there is no brand or inventory service. */
const memberCatalog = (() => {
    const byId = id => document.getElementById(id);
    let query = '';
    const node = (tag,text = '',className = '') => {const element=document.createElement(tag);element.textContent=text;element.className=className;return element;};
    const searchForm = (page,id,label) => {
        const old = document.querySelector('#'+page+' .search-bar');
        const form = node('form','','member-product-search');form.setAttribute('role','search');form.setAttribute('aria-label',label);
        const title = node('label',label);title.htmlFor=id;
        const row = node('div','','search-bar'),input=node('input','','search-input');input.id=id;input.type='search';input.placeholder='名称、分类或描述';input.autocomplete='off';input.maxLength=100;
        const submit=node('button','搜索','member-search-submit');submit.type='submit';row.append(input,submit);form.append(title,row);old.replaceWith(form);
        return {form,input};
    };
    const home=searchForm('homePage','homeProductSearch','搜索样例商品');
    const list=searchForm('productListPage','listProductSearch','筛选样例商品');
    const description=node('p','仅搜索本页已有的商品名称、分类、描述与样例标签；不查询真实品牌、价格或库存。','member-demo-note');description.id='catalogSearchHint';list.form.after(description);list.input.setAttribute('aria-describedby',description.id);
    const clear=node('button','清空搜索','member-search-clear');clear.type='button';clear.hidden=true;list.form.append(clear);
    const status=node('p','','member-checkout-feedback');status.id='catalogResults';status.setAttribute('role','status');byId('allProductGrid').before(status);
    const empty=node('div','','member-catalog-empty');empty.hidden=true;empty.append(node('p','没有匹配的样例商品。可以缩短关键词、清除分类，或重置全部条件。'));
    const reset=node('button','重置全部条件','member-checkout-link');reset.type='button';empty.append(reset);byId('allProductGrid').after(empty);
    const more=document.querySelector('#homePage .section-more'),moreButton=node('button','','section-more');moreButton.type='button';moreButton.append(...more.childNodes);moreButton.addEventListener('click',()=>open(''));more.replaceWith(moreButton);
    document.querySelector('#homePage .section-header .section-title').textContent='样例商品';
    home.form.addEventListener('submit',event=>{event.preventDefault();open('',home.input.value);});
    list.form.addEventListener('submit',event=>{event.preventDefault();query=list.input.value.trim();render();});
    list.input.addEventListener('input',event=>{if(!event.isComposing){query=list.input.value.trim();render();}});
    list.input.addEventListener('compositionend',()=>{query=list.input.value.trim();render();});
    clear.addEventListener('click',()=>{query='';list.input.value='';render();list.input.focus();});
    reset.addEventListener('click',()=>{query='';currentCategory='';list.input.value='';render();list.input.focus();});
    function cards(container,items) {
        container.replaceChildren();
        for(const product of items){
            const card=node('button','','product-card');card.type='button';card.dataset.productId=product.id;card.addEventListener('click',()=>openProductDetail(product.id));
            const picture=node('div','','product-image'),img=document.createElement('img');img.src='product-placeholder.svg';img.alt='';picture.append(img);
            const info=node('div','','product-info'),price=node('span','','product-price');price.append(node('small','样例价','member-price-label'),node('span','¥'+product.price.toFixed(2)));
            info.append(node('span',product.name,'product-name'),node('span',product.desc,'product-desc'),node('span',product.category+(product.tags.length?' · '+product.tags.join(' / '):''),'member-catalog-tags'),price);
            card.append(picture,info);container.append(card);
        }
    }
    function title() {return currentCategory || (query ? '搜索结果' : '全部商品');}
    function render() {
        const words=query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
        const visible=products.filter(product=>(!currentCategory || product.category===currentCategory) && words.every(word=>[product.name,product.category,product.desc,...product.tags].join(' ').toLocaleLowerCase().includes(word)));
        byId('filterBar').style.display=currentCategory?'flex':'none';byId('currentFilter').textContent=currentCategory;
        clear.hidden=list.input.value.length===0;empty.hidden=visible.length!==0;
        status.textContent='找到 '+visible.length+' / '+products.length+' 件样例商品'+(currentCategory?' · 分类：'+currentCategory:'')+(query?' · 关键词：'+query:'')+'。';
        cards(byId('allProductGrid'),visible);
        if(currentPage==='productList')byId('headerTitle').textContent=title();
    }
    function open(category,term='') {
        currentCategory=category;query=term.trim();list.input.value=query;render();switchPage('productList');
    }
    function clearCategory() {currentCategory='';render();list.input.focus();}
    function renderHome() {cards(byId('productGrid'),products);}
    return {open,clearCategory,renderHome,title};
})();
function openProductList(category) {memberCatalog.open(category);}
function clearCategoryFilter() {memberCatalog.clearCategory();}
function renderProducts() {memberCatalog.renderHome();}
