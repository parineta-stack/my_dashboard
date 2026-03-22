let chart;
let currentType = "bar";
let currentData = [];

// Render Chart
function renderChart(labels, values) {
  if (chart) chart.destroy();
  const ctx = document.getElementById("myChart").getContext("2d");
  chart = new Chart(ctx, {
    type: currentType,
    data: {
      labels: labels,
      datasets: [{
        label: "Sales Data",
        data: values,
        backgroundColor: [
          "#ff80ab","#82b1ff","#69f0ae","#ffd740","#ffab40","#b388ff","#00e5ff","#ff5252"
        ]
      }]
    },
    options: { responsive:true, maintainAspectRatio:false, animation:{duration:1200} }
  });
  updateKPIs(currentData);
  updateTable(currentData);
}

// Change chart type
function setChartType(type) {
  currentType = type;
  if(currentData.length>0){
    const labels = currentData.map(d=>d.product);
    const values = currentData.map(d=>Number(d.amount));
    renderChart(labels, values);
    document.getElementById("chartTitle").innerText = type.toUpperCase() + " Chart 📊";
  }
}

// Load MySQL
function loadMySQL() {
  fetch("http://localhost:5000/data")
    .then(res=>res.json())
    .then(data=>{
      currentData = data;
      populateFilters(currentData);
      applyFilters();
      document.getElementById("chartTitle").innerText = "MySQL Data 📊";
    });
}

// CSV Upload (multiple)
document.addEventListener("DOMContentLoaded", ()=>{
  document.getElementById("csvFile").addEventListener("change", function(e){
    const files = Array.from(e.target.files);
    let allData = [];
    let filesProcessed = 0;
    files.forEach(file=>{
      Papa.parse(file,{
        header:true,
        skipEmptyLines:true,
        complete:function(results){
          const formattedData = results.data.map(d=>({
            product: d.product || "N/A",
            category: d.category || "General",
            region: d.region || "Unknown",
            date: d.date || "2026-01-01",
            amount: d.amount || 0
          }));
          allData = allData.concat(formattedData);
          filesProcessed++;
          if(filesProcessed===files.length){
            currentData = allData;
            populateFilters(currentData);
            applyFilters();
            document.getElementById("chartTitle").innerText = "CSV Data 📄";
          }
        }
      });
    });
  });
});

// Export Data
function exportData(){
  if(currentData.length===0){ alert("No data to export!"); return; }
  let csv="product,category,region,date,amount\n";
  currentData.forEach(d=>{ csv+=`${d.product},${d.category},${d.region},${d.date},${d.amount}\n`; });
  const blob = new Blob([csv], {type:"text/csv"});
  const url = window.URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url; a.download="export.csv"; a.click();
}

// Update Table
function updateTable(data){
  const tbody = document.querySelector("#dataTable tbody");
  tbody.innerHTML="";
  data.forEach(d=>{
    tbody.innerHTML+=`
      <tr>
        <td>${d.product}</td>
        <td>${d.category}</td>
        <td>${d.region}</td>
        <td>${d.date}</td>
        <td>${d.amount}</td>
      </tr>
    `;
  });
}

// Update KPIs
function updateKPIs(data){
  const amounts = data.map(d=>Number(d.amount));
  const total = amounts.reduce((a,b)=>a+b,0);
  const count = amounts.length;
  const max = Math.max(...amounts);
  const min = Math.min(...amounts);
  const avg = (total/count).toFixed(2);
  document.getElementById("total").innerText = "₹"+total;
  document.getElementById("count").innerText = count;
  document.getElementById("max").innerText = "₹"+max;
  document.getElementById("min").innerText = "₹"+min;
  document.getElementById("avg").innerText = "₹"+avg;
}

// Populate filter dropdowns
function populateFilters(data){
  const categorySet = new Set(data.map(d=>d.category));
  const regionSet = new Set(data.map(d=>d.region));
  const categorySelect = document.getElementById("filterCategory");
  const regionSelect = document.getElementById("filterRegion");
  categorySelect.innerHTML='<option value="All">All</option>';
  regionSelect.innerHTML='<option value="All">All</option>';
  categorySet.forEach(cat=>{ categorySelect.innerHTML+=`<option value="${cat}">${cat}</option>`; });
  regionSet.forEach(reg=>{ regionSelect.innerHTML+=`<option value="${reg}">${reg}</option>`; });
}

// Apply Filters
function applyFilters(){
  const category = document.getElementById("filterCategory").value;
  const region = document.getElementById("filterRegion").value;
  const fromDate = document.getElementById("filterFrom").value;
  const toDate = document.getElementById("filterTo").value;

  let filteredData = currentData;
  if(category!=="All") filteredData=filteredData.filter(d=>d.category===category);
  if(region!=="All") filteredData=filteredData.filter(d=>d.region===region);
  if(fromDate) filteredData=filteredData.filter(d=>new Date(d.date)>=new Date(fromDate));
  if(toDate) filteredData=filteredData.filter(d=>new Date(d.date)<=new Date(toDate));

  const labels = filteredData.map(d=>d.product);
  const values = filteredData.map(d=>Number(d.amount));
  renderChart(labels, values);
  updateKPIs(filteredData);
  updateTable(filteredData);
}