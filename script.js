import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

let data;

const response = await fetch('https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/cyclist-data.json');

if (response.ok) data = await response.json();

else document.querySelector('#title').textContent = 'data fetch error';

const margin = { top: 20, right: 30, bottom: 50, left: 60 };

const width = 920;

const height = 630;

const x = d3.scaleLinear()
    .domain([d3.min(data, d => d.Year), d3.max(data, d => d.Year)])
    .range([margin.left, width - margin.right])
    .nice();

const parseTime = d3.timeParse('%M:%S');

const parsedTime = data.map(item => parseTime(item.Time));

const y = d3.scaleUtc()
    .domain(d3.extent(parsedTime))
    .range([margin.top, height - margin.bottom]);

const svg = d3.create('svg')
    .attr('height', height)
    .attr('width', width)
    .attr("viewBox", [0, 0, width, height])
    .style('min-width', '860px')
    .style('margin', '0 auto')
    .style('display', 'block');

svg.append('g')
    .attr('transform', `translate(0, ${height - margin.bottom})`)
    .call(d3.axisBottom(x)
        .tickFormat(d3.format(''))
    )
    .attr('id', 'x-axis');

svg.append('g')
    .attr('transform', `translate(${margin.left}, 0)`)
    .call(d3.axisLeft(y)
        .tickFormat(d3.timeFormat('%M:%S'))
    )
    .attr('id', 'y-axis');

svg.append('text')
    .attr('transform', `translate(${width / 2}, ${height - margin.bottom + 40})`)
    .attr('text-anchor', 'middle')
    .text('Year');

svg.append('text')
    .attr('transform', `rotate(-90 10 ${height / 2})`)
    .attr('x', 10)
    .attr('y', height / 2)
    .attr('text-anchor', 'middle')
    .attr('dominant-baseline', 'middle')
    .text('Time (minutes)');

svg.selectAll('circle')
    .data(data)
    .join('circle')
    .attr('cx', d => x(d.Year))
    .attr('cy', d => y(parseTime(d.Time)))
    .attr('r', 4)
    .attr('fill', 'blue')
    .attr('data-xvalue', d => d.Year)
    .attr('data-yvalue', d => new Date(parseTime(d.Time)).toISOString())
    .classed('dot', true)
    .attr('fill', d => d.Doping.length > 0 ? 'darkgreen' : 'orange')
    .on('mouseover', (e, d) => {
        const [x, y] = d3.pointer(e, document.body);

        d3.select('#container')
            .append('div')
            .attr('id', 'tooltip')
            .attr('style', `position: absolute; left: ${x + 20}px; top: ${y}px; background: rgba(0, 0, 0, 0.7); color: white; padding: 5px; border-radius: 5px;`)
            .attr('width', '100')
            .attr('height', 'auto')
            .attr('data-year', e.target.dataset.xvalue)
            .attr('pointer-events', 'none')
            .html(`${d.Name}: ${d.Nationality}<br>${d.Year}, ${d.Time}<br>${d.Doping}`);
    })
    .on('mouseleave', () => {
        d3.select('#tooltip')
            .remove();
    });

const legend = svg.append('g')
    .attr('id', 'legend');

legend.append('circle')
    .attr('fill', 'orange')
    .attr('cx', '700')
    .attr('cy', '150')
    .attr('r', '5');

legend.append('circle')
    .attr('fill', 'darkgreen')
    .attr('cx', '700')
    .attr('cy', '180')
    .attr('r', '5');

legend.append('text')
    .attr('x', '720')
    .attr('y', '155')
    .text('No doping allegations');

legend.append('text')
    .attr('x', '720')
    .attr('y', '185')
    .text('Riders with doping allegations');

container.append(svg.node());