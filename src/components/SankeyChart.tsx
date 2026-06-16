import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { 
  sankey as d3Sankey, 
  sankeyLinkHorizontal, 
  sankeyCenter 
} from 'd3-sankey';

interface SankeyNode {
  name: string;
  color?: string;
  index?: number;
}

interface SankeyLink {
  source: number | string;
  target: number | string;
  value: number;
}

interface SankeyData {
  nodes: SankeyNode[];
  links: SankeyLink[];
}

interface SankeyChartProps {
  data: SankeyData;
  width?: number;
  height?: number;
}

const SankeyChart: React.FC<SankeyChartProps> = ({ data, width = 600, height = 400 }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length || !data.links.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 10, right: 10, bottom: 10, left: 10 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const sankey = d3Sankey<SankeyNode, SankeyLink>()
      .nodeWidth(15)
      .nodePadding(10)
      .extent([[0, 0], [innerWidth, innerHeight]])
      .nodeAlign(sankeyCenter);

    const { nodes, links } = sankey({
      nodes: data.nodes.map(d => ({ ...d })),
      links: data.links.map(d => ({ ...d }))
    });

    const color = d3.scaleOrdinal(d3.schemeCategory10);

    // Links
    g.append('g')
      .attr('fill', 'none')
      .attr('stroke-opacity', 0.2)
      .selectAll('path')
      .data(links)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d: any) => d.color || '#3C3633')
      .attr('stroke-width', d => Math.max(1, d.width || 0))
      .append('title')
      .text(d => `${(d.source as any).name} → ${(d.target as any).name}\n${d.value.toLocaleString()} L`);

    // Nodes
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g');

    node.append('rect')
      .attr('x', d => d.x0 || 0)
      .attr('y', d => d.y0 || 0)
      .attr('height', d => (d.y1 || 0) - (d.y0 || 0))
      .attr('width', d => (d.x1 || 0) - (d.x0 || 0))
      .attr('fill', (d, i) => d.color || color(i.toString()))
      .attr('stroke', '#000')
      .attr('stroke-width', 0.5);

    node.append('text')
      .attr('x', d => (d.x0 || 0) < innerWidth / 2 ? (d.x1 || 0) + 6 : (d.x0 || 0) - 6)
      .attr('y', d => ((d.y1 || 0) + (d.y0 || 0)) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', d => (d.x0 || 0) < innerWidth / 2 ? 'start' : 'end')
      .text(d => d.name)
      .style('font-size', '8px')
      .style('font-weight', 'bold')
      .style('fill', '#3C3633')
      .style('text-transform', 'uppercase')
      .style('pointer-events', 'none');

    node.append('title')
      .text(d => `${d.name}\n${d.value?.toLocaleString()} L`);

  }, [data, width, height]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-white/50 rounded-sm overflow-hidden">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  );
};

export default SankeyChart;
