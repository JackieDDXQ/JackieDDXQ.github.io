// Requires the root preview server on port 8080, Playwright and Microsoft Edge.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const checks=[
 'scripts/ui-interactions-check.cjs','scripts/case-reading-check.cjs',
 'scripts/fallback-ui-check.cjs','scripts/home-motion-check.cjs',
 'scripts/about-motion-check.cjs','scripts/project-questions-check.cjs',
 'scripts/reading-entry-check.cjs','scripts/spatial-system-check.cjs',
 'scripts/dictionary-ui-check.cjs','scripts/emall-navigation-check.cjs',
 'scripts/emall-workbench-check.cjs','scripts/emall-order-dialog-check.cjs','scripts/emall-address-check.cjs','scripts/emall-product-editor-check.cjs','scripts/emall-product-dialog-check.cjs','scripts/emall-product-images-check.cjs','scripts/carlife-route-check.cjs',
 'scripts/teld-navigation-check.cjs','scripts/teld-dialog-check.cjs',
 'scripts/teld-form-check.cjs','scripts/member-flow-check.cjs','scripts/emall-member-entry-check.cjs','scripts/emall-member-navigation-check.cjs','scripts/emall-member-address-check.cjs','scripts/emall-member-checkout-check.cjs','scripts/emall-member-orders-check.cjs','scripts/emall-clerk-check.cjs','scripts/emall-member-vouchers-check.cjs','lab/tests/network-model.test.mjs',
 'lab/tests/argument-folders-check.cjs','lab/tests/rights-folder-anchor-check.cjs'
];
if(process.argv.includes('--list')){console.log(checks.join('\n'));process.exit(0)}
const failed=[];
for(const check of checks){
 console.log('\nUI check: '+check);
 const result=spawnSync(process.execPath,[check],{cwd:path.resolve(__dirname,'..'),env:process.env,stdio:'inherit'});
 if(result.error||result.status!==0){failed.push(check);if(result.error)console.error(result.error.message)}
}
console.log('\n'+(checks.length-failed.length)+'/'+checks.length+' UI check scripts passed.');
if(failed.length){console.error('Failed checks:\n'+failed.join('\n'));process.exitCode=1}
