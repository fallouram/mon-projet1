const url = "https://cdn.freecodecamp.org/testable-projects-fcc/data/tree_map/movie-data.json"
async function chargedata() {
  const data = await d3.json(url);
  return data
}
chargedata().then(data => {
  // Initialiser les filtres 
  console.log(data);
  console.log(donnerbrut(data));
 createtreemap(data) 
  createBarChart(data)
  createScatter_plot(data)
  createLineChart(data)
});
function donnerbrut(data) {

  const donnerutil = data.children.flatMap(d =>
    d.children.map(child => ({
      categorie: d.name,
      value: +(child.value),
      nbr: d.children.length 
    }))
  );
  const groupe = d3.group(donnerutil, d => d.categorie);
  return Array.from(groupe, ([categorie, it]) => ({
    categorie: categorie,
    value: d3.sum(it, d => d.value),
    nbr:d3.sum(it, d => d.nbr), 
  }));
}

function createtreemap(data) {
  const width = 600;
  const height = 500;

  const svg = d3.select("#chart1")
    .append("svg")
    .attr("width", width)
    .attr("height", height);
  const donneesAggregees = donnerbrut(data);

  const donneesHierarchie = {
    name: "root",
    children: donneesAggregees.map(d => ({
      categorie: d.categorie,
      value: 100  
    }))
  };
  const root = d3.hierarchy(donneesHierarchie)
    .sum(d => d.value);
  d3.treemap()
    .size([width - 50, height - 50])
    .padding(2)(root);

  const color = d3.scaleOrdinal()
    .domain(donneesAggregees.map(d => d.categorie))
    .range([
      "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
      "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf",
      "#aec7e8", "#ffbb78", "#98df8a", "#ff9896", "#c5b0d5"
    ]);

  const leaf = svg.selectAll("g")
    .data(root.leaves())
    .enter()       
    .append("g")  
    .attr("transform", d => `translate(${d.x0}, ${d.y0})`);

  leaf.append("rect")
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => color(d.data.categorie))
    .attr("stroke", "white");

  leaf.append("text")
    .attr("x", 5)
    .attr("y", 15)
    .text(d => d.data.categorie)
    .attr("fill", "white")
    .attr("font-size", "11px")
    .attr("font-weight", "bold");


  leaf.append("text")
    .attr("x", 5)
    .attr("y", 30)
    .text(d => {
      const valeurreel = donneesAggregees.find(
        x => x.categorie === d.data.categorie
      );
      return valeurreel ? valeurreel.value : "";
    })
    .attr("fill", "white")
    .attr("font-size", "9px");
    leaf.append("title")
    .text(d => {
      const vraieValeur = donneesAggregees.find(
        item => item.categorie === d.data.categorie
      );
      return `${d.data.categorie}\n${vraieValeur ? vraieValeur.value : ''}`;
    });
   
    
}


function createBarChart(data) {
  const width = 500;
  const height = 400;
  
  const svg = d3.select("#chart2")
    .append("svg")
    .attr("width",width )
    .attr("height", height);
  const donneesu = donnerbrut(data);

  const color = d3.scaleOrdinal()
  .domain(donneesu.map(d => d.categorie))
  .range([
    "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
    "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf",
    "#aec7e8", "#ffbb78", "#98df8a", "#ff9896", "#c5b0d5"
  ]);


  const xScale = d3.scaleBand()
    .domain(donneesu.map(d => d.categorie))
    .range([0, 400])
    .padding(0.1);
  const yScale = d3.scaleLinear()
    .domain([0, d3.max(donneesu, d => d.value)+1000000000])
    .range([300, 0]);
    let axex = d3.axisBottom(xScale)
    let axey = d3.axisLeft(yScale)
    svg.append("g")
        .attr("transform", `translate(80 ,${height- 50 })`)
        .call(axex)
    svg.append("g")
        .call(axey)
        .attr("transform", `translate(80 ,50 )`);
  svg.selectAll("rect")
    .data(donneesu)
    .enter()
    .append("rect")
    .attr("x", d => xScale(d.categorie)+80)
    .attr("y", d => yScale(d.value)+50)
    .attr("width", xScale.bandwidth())
    .attr("height", d => 300 - yScale(d.value))
    .attr("fill", d => color(d.categorie))
    .on("mouseover", function(event, d) { 
      d3.select(this).attr("fill", "rgb(232, 192, 106)"); 
      svg.append("text") 
      .attr("class", "tooltip-text")  
        .attr("x", xScale(d.categorie)) 
        .attr("y", yScale(d.value) ) 
        .text(`${d.categorie} : ${d.value}`); 
    }) 
    .on("mouseout", function() { 
      d3.select(this).attr("fill",  d => color(d.categorie)); 
      svg.selectAll(".tooltip-text").remove()
    }); 
 
}
function createScatter_plot(data) {
  const margin = { top: 50, right: 130, bottom: 150, left: 150 }
const width = 700 - margin.left - margin.right;
const height = 450 - margin.top - margin.bottom;

const svg = d3.select("#chart3")
  .append("svg")
  .attr("width", width + margin.left + margin.right)
  .attr("height", height + margin.top + margin.bottom)

  const g=svg.append("g")
  .attr("transform", `translate(${margin.left}, ${margin.top})`);

const donneesu = donnerbrut(data);


const color = d3.scaleOrdinal()
.domain(donneesu.map(d => d.categorie))
.range([
  "#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd",
  "#8c564b", "#e377c2", "#7f7f7f", "#bcbd22", "#17becf",
  "#aec7e8", "#ffbb78", "#98df8a", "#ff9896", "#c5b0d5"
]);

const xScale = d3.scaleLog()
  .domain([1, d3.max(donneesu, d => d.value)])
  .range([0, width]);

const yScale = d3.scaleLinear()
  .domain([d3.min(donneesu, d => d.nbr) , d3.max(donneesu, d => d.nbr) + 500])
  .range([height, 0]);  

  const axeX = d3.axisBottom(xScale)
  .ticks(10);

const axeY = d3.axisLeft(yScale);

g.append("g")
  .attr("transform", `translate(-100, ${height})`)  
  .call(axeX);

g.append("g")
  .attr("transform", `translate(-100,0)`)
  .call(axeY);

  g.selectAll("circle")
  .data(donneesu)
  .enter()       
  .append("circle") 
  .attr("cx", d => xScale(d.value)-100)
  .attr("cy", d => yScale(d.nbr))
  .attr("r", 5)
  .attr("fill", d => color(d.categorie))
  .on("mouseover", function(event, d) { 
    d3.select(this).attr("fill", "rgb(232, 192, 106)"); 
    svg.append("text") 
    .attr("class", "tooltip-text")  
      .attr("x", xScale(d.value)-200) 
      .attr("y", yScale(d.nbr) ) 
      .text(`${d.value} : ${d.nbr}`); 
  }) 
  .on("mouseout", function() { 
    d3.select(this).attr("fill",  d => color(d.categorie)); 
    svg.selectAll(".tooltip-text").remove()
  }); 
}




function createLineChart(data) {
  const width = 500;
  const height = 400;

  const svg = d3.select("#chart4")
    .append("svg")
    .attr("width",width )
    .attr("height", height);
  const donneesu = donnerbrut(data);

  const xScale = d3.scaleBand()
    .domain(donneesu.map(d => d.categorie))
    .range([0, 400])
    .padding(0.1);
  const yScale = d3.scaleLinear()
    .domain([0, d3.max(donneesu, d => d.value)+1000000000])
    .range([300, 0]);
    let axex = d3.axisBottom(xScale)
    let axey = d3.axisLeft(yScale)
    svg.append("g")
        .attr("transform", `translate(80 ,${height-50})`)
        .call(axex)
    svg.append("g")
    .attr("transform", `translate(80 ,50 )`)
    .call(axey)
 
        const line = d3.line()
        .x(d =>xScale(d.categorie)+80) 
        .y(d => yScale(d.value)+50);
        svg.append("path")
        .datum(donneesu)
        .attr("d", line)
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)      
}