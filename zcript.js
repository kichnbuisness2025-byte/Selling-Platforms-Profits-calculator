const shippingRates={meesho:40,amazon:60,flipkart:55,snapdeal:50,shopclues:45,paytmmall:50,nykaa:35};
const platformColors={meesho:'#f59e0b',amazon:'#ff9900',flipkart:'#2563eb',snapdeal:'#ef4444',shopclues:'#10b981',paytmmall:'#8b5cf6',nykaa:'#ec4899'};
let highestProfit=-Infinity,highestProfitRow=null;

document.getElementById("platform").addEventListener("change",()=>{document.getElementById("shipping").value=shippingRates[document.getElementById("platform").value];});
document.getElementById("shipping").value=shippingRates["meesho"];

document.getElementById("calcBtn").addEventListener("click",()=>{
    const platform=document.getElementById("platform").value;
    const buying=parseFloat(document.getElementById("buying").value)||0;
    const selling=parseFloat(document.getElementById("selling").value)||0;
    const gstPercent=parseFloat(document.getElementById("gstPercent").value)||0;
    const shipping=shippingRates[platform];
    const gstOnShipping=(shipping*gstPercent)/100;
    const totalFees=shipping+gstOnShipping;
    const netProfit=selling-buying-totalFees;
    const profitMargin=selling?(netProfit/selling)*100:0;

    const tbody=document.querySelector("#historyTable tbody");
    const tr=document.createElement("tr");
    tr.innerHTML=`<td>${tbody.children.length+1}</td>
                  <td>${platform.charAt(0).toUpperCase()+platform.slice(1)}</td>
                  <td>₹ ${buying.toFixed(2)}</td>
                  <td>₹ ${selling.toFixed(2)}</td>
                  <td>₹ ${shipping.toFixed(2)}</td>
                  <td>₹ ${gstOnShipping.toFixed(2)}</td>
                  <td>₹ ${totalFees.toFixed(2)}</td>
                  <td>₹ ${netProfit.toFixed(2)}</td>
                  <td>${profitMargin.toFixed(2)}%</td>`;
    tbody.appendChild(tr);

    if(netProfit>highestProfit){if(highestProfitRow)highestProfitRow.classList.remove("best-profit");highestProfit=netProfit;highestProfitRow=tr;tr.classList.add("best-profit");}

    document.querySelectorAll("#compareInputs input.compare-buying").forEach(input=>{input.value=buying.toFixed(2);});
    document.querySelectorAll("#compareInputs input.compare-selling").forEach(input=>{input.value=selling.toFixed(2);});
});

// Compare Platforms
document.getElementById("compareBtn").addEventListener("click",()=>{
    const gstPercent=parseFloat(document.getElementById("gstPercent").value)||0;
    const compareTableBody=document.querySelector("#compareTable tbody");
    compareTableBody.innerHTML="";
    const rowsData=[];

    document.querySelectorAll("#compareInputs tr").forEach(row=>{
        const platform=row.querySelector("input.compare-selling").dataset.platform;
        const buying=parseFloat(row.querySelector("input.compare-buying").value)||0;
        const selling=parseFloat(row.querySelector("input.compare-selling").value)||0;
        const shipping=shippingRates[platform];
        const gst=(shipping*gstPercent)/100;
        const totalFees=shipping+gst;
        const netProfit=selling-buying-totalFees;
        const profitMargin=selling?(netProfit/selling)*100:0;
        rowsData.push({platform,selling,shipping,gst,totalFees,netProfit,profitMargin});
    });

    // Sort descending by profit
    rowsData.sort((a,b)=>b.netProfit-a.netProfit);

    const labels=[],profits=[],bgColors=[];
    const maxProfit=Math.max(...rowsData.map(r=>r.netProfit));

    rowsData.forEach(r=>{
        const tr=document.createElement("tr");
        tr.innerHTML=`<td>${r.platform.charAt(0).toUpperCase()+r.platform.slice(1)}</td>
                      <td>₹ ${r.selling.toFixed(2)}</td>
                      <td>₹ ${r.shipping.toFixed(2)}</td>
                      <td>₹ ${r.gst.toFixed(2)}</td>
                      <td>₹ ${r.totalFees.toFixed(2)}</td>
                      <td>₹ ${r.netProfit.toFixed(2)}</td>
                      <td>${r.profitMargin.toFixed(2)}%</td>`;
        if(r.netProfit===maxProfit)tr.style.backgroundColor='#dcfce7';
        compareTableBody.appendChild(tr);

        labels.push(r.platform.charAt(0).toUpperCase()+r.platform.slice(1));
        profits.push(r.netProfit);
        bgColors.push(r.netProfit===maxProfit?'#22c55e':platformColors[r.platform]);
    });

    const ctx=document.getElementById("profitChart").getContext("2d");
    if(window.profitChartInstance)window.profitChartInstance.destroy();
    window.profitChartInstance=new Chart(ctx,{
        type:"bar",
        data:{labels,datasets:[{label:"Net Profit (₹)",data:profits,backgroundColor:bgColors}]},
        options:{responsive:true,plugins:{legend:{display:false}}}
    });
});

// Download CSV
document.getElementById("downloadCSV").addEventListener("click",()=>{
    const table=document.getElementById("compareTable");
    let csv="";
    Array.from(table.rows).forEach(row=>{csv+=Array.from(row.cells).map(cell=>cell.innerText).join(",")+"\n";});
    const blob=new Blob([csv],{type:"text/csv"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url;a.download="compare_table.csv";a.click();
    URL.revokeObjectURL(url);
});

// Toggle Dark/Light
document.getElementById("modeToggleTop").addEventListener("click",()=>{
    document.body.classList.toggle("dark-mode");
    document.getElementById("modeToggleTop").innerText=document.body.classList.contains("dark-mode")?"☀️":"🌙";
});
