const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390]){
   const p=await browser.newPage({viewport:{width,height:950},reducedMotion:'reduce'}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto('http://127.0.0.1:8080/projects/prototypes/rights-management/omni/dist/index.html#/system/dictionary');
   const types=p.locator('.rm-dictionary-columns > .ant-card').nth(0),items=p.locator('.rm-dictionary-columns > .ant-card').nth(1);
   await items.getByRole('heading',{name:'办理订单状态 · 字典项'}).waitFor();
   assert.equal(await items.locator('tbody tr[data-row-key]').count(),6);
   await types.getByRole('button',{name:'号码控制',exact:true}).click();
   await items.getByText('此类型暂无示例字典项',{exact:false}).waitFor();
   await types.getByRole('button',{name:'新增字典类型',exact:true}).click();
   let dialog=p.getByRole('dialog');
   await dialog.getByLabel('字典名称',{exact:true}).fill('测试类别');
   await dialog.getByLabel('类型编码',{exact:true}).fill('ui_test');
   await dialog.getByRole('button',{name:/保\s*存/}).click();
   await items.getByRole('heading',{name:'测试类别 · 字典项'}).waitFor();
   await items.getByRole('button',{name:'新增字典项',exact:true}).click();
   await dialog.getByLabel('字典键值',{exact:true}).fill('a');
   await dialog.getByLabel('字典标签',{exact:true}).fill('测试标签');
   await dialog.getByRole('button',{name:/保\s*存/}).click();
   await items.getByRole('button',{name:'编辑字典项：测试标签',exact:true}).waitFor();
   await items.getByRole('button',{name:'新增字典项',exact:true}).click();
   await dialog.getByLabel('字典键值',{exact:true}).fill('a');
   await dialog.getByLabel('字典标签',{exact:true}).fill('重复');
   await dialog.getByRole('button',{name:/保\s*存/}).click();
   await dialog.getByText('此类型下的键值已存在',{exact:true}).waitFor();
   await dialog.getByRole('button',{name:/取\s*消/}).click();
   await items.getByRole('button',{name:'编辑字典项：测试标签',exact:true}).click();
   assert.equal(await dialog.getByLabel('字典键值',{exact:true}).inputValue(),'a');
   await dialog.getByLabel('字典标签',{exact:true}).fill('修改后的标签');
   await dialog.getByRole('button',{name:/保\s*存/}).click();
   await items.getByRole('button',{name:'删除字典项：修改后的标签',exact:true}).click();
   await p.getByRole('dialog').getByRole('button',{name:/取\s*消/}).click();
   assert.equal(await items.locator('tbody tr[data-row-key]').count(),1);
   await items.getByRole('button',{name:'删除字典项：修改后的标签',exact:true}).click();
   await p.getByRole('dialog').getByRole('button',{name:/删\s*除/}).click();
   await items.getByText('此类型暂无示例字典项',{exact:false}).waitFor();
   await types.getByRole('button',{name:'删除类型：测试类别',exact:true}).click();
   await p.getByRole('dialog').getByRole('button',{name:/删\s*除/}).click();
   await items.getByRole('heading',{name:'办理订单状态 · 字典项'}).waitFor();
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   await p.reload();
   await items.getByRole('heading',{name:'办理订单状态 · 字典项'}).waitFor();
   assert.equal(await items.locator('tbody tr[data-row-key]').count(),6);
   assert.equal(await types.getByRole('button',{name:'测试类别',exact:true}).count(),0);
   await p.screenshot({path:path.join(require('node:os').tmpdir(),'dictionary-verified-'+width+'.png'),fullPage:true});
   assert.deepEqual(errors,[]);
   console.log('PASS',width,'selection, empty state, add/edit, duplicate validation, delete/cancel, mobile overflow');
   await p.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
