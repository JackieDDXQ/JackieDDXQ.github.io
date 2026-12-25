/* Filter the existing sample rows; never imply a backend address lookup. */
(() => {
    const form = document.getElementById('address-filter');
    const rows = [...document.querySelectorAll('.table-container tbody tr')];
    const province = document.getElementById('province');
    const city = document.getElementById('city');
    const district = document.getElementById('district');
    const fields = ['recipient', 'contact-phone', 'user-phone'].map(id => document.getElementById(id));
    const result = document.getElementById('address-results');
    const syncRegions = () => {
        city.disabled = !province.value;
        district.disabled = !city.value;
    };
    const filter = () => {
        let count = 0;
        rows.forEach(row => {
            const cells = [...row.cells].map(cell => cell.textContent.trim());
            const region = cells[3];
            const matchesProvince = !province.value || region.includes(province.value)
                || Object.keys(regionData[province.value] || {}).some(name => region.includes(name));
            const matches = fields.every((field, index) => cells[index].includes(field.value.trim()))
                && matchesProvince && (!city.value || region.includes(city.value))
                && (!district.value || region.includes(district.value));
            row.hidden = !matches;
            if (matches) count++;
        });
        result.textContent = `找到 ${count} 条示例地址（共 ${rows.length} 条）；仅在本页样例中筛选。`;
        document.getElementById('address-empty').hidden = count > 0;
    };
    form.hidden = false;
    form.addEventListener('submit', event => { event.preventDefault(); filter(); });
    form.addEventListener('reset', () => {
        // Native reset runs after the reset event; update dependent options afterwards.
        setTimeout(() => { onProvinceChange(); syncRegions(); filter(); }, 0);
    });
    province.addEventListener('change', syncRegions);
    city.addEventListener('change', syncRegions);
    syncRegions();
})();
